# -*- coding: utf-8 -*-
# Сюжет из админки — admin_story.json, admin_characters.json, admin_settings.json

transform sprite_left:
    xalign 0.2
    yalign 1.0

transform sprite_center:
    xalign 0.5
    yalign 1.0

transform sprite_right:
    xalign 0.8
    yalign 1.0

transform sprite_fade_in:
    alpha 0
    linear 0.35 alpha 1

transform sprite_zoom_in:
    zoom 0.85
    linear 0.3 zoom 1.0

init 300 python:
    import json

    def _load_admin_data():
        scenes, chars, settings = [], {}, {}
        if renpy.loadable("data/admin_story.json"):
            try:
                with renpy.open_file("data/admin_story.json", encoding="utf-8") as f:
                    d = json.load(f)
                scenes = d.get("scenes") or []
            except Exception:
                pass
        if renpy.loadable("data/admin_characters.json"):
            try:
                with renpy.open_file("data/admin_characters.json", encoding="utf-8") as f:
                    chars = {ch.get("id", ""): ch for ch in json.load(f) if ch.get("id")}
            except Exception:
                pass
        if renpy.loadable("data/admin_settings.json"):
            try:
                with renpy.open_file("data/admin_settings.json", encoding="utf-8") as f:
                    settings = json.load(f)
            except Exception:
                pass
        return scenes, chars, settings

    _admin_scenes, _admin_chars, _admin_settings = _load_admin_data()
    admin_scenes_by_id = {s.get("id", ""): s for s in _admin_scenes if s.get("id")}

    def _get_char(speaker_id):
        if not speaker_id or speaker_id == "narrator":
            return None
        predefined = getattr(store, speaker_id, None)
        if predefined and callable(predefined):
            return predefined
        ch = _admin_chars.get(speaker_id)
        if ch:
            return Character(ch.get("name") or speaker_id, color=ch.get("color") or "#ffffff")
        return Character(speaker_id, color="#ffffff")

    def _get_sprite(speaker_id, dialogue_sprite=None):
        if dialogue_sprite and (dialogue_sprite or "").strip():
            return (dialogue_sprite or "").strip()
        ch = _admin_chars.get(speaker_id)
        if not ch:
            return None
        for img in ch.get("images") or []:
            tag = (img.get("tag") or "").strip()
            fn = (img.get("file") or "").strip()
            if tag and fn:
                return tag
        return None

    def _get_sprite_at_list(position, effect):
        pos_map = {"left": renpy.store.sprite_left, "center": renpy.store.sprite_center, "right": renpy.store.sprite_right}
        eff_map = {"fade": renpy.store.sprite_fade_in, "zoom": renpy.store.sprite_zoom_in}
        at_list = []
        pos = (position or "").strip().lower() or "center"
        if pos in pos_map:
            at_list.append(pos_map[pos])
        else:
            at_list.append(pos_map["center"])
        ef = (effect or "").strip().lower()
        if ef in eff_map:
            at_list.append(eff_map[ef])
        return at_list

    def run_admin_story():
        if not admin_scenes_by_id:
            renpy.say(None, "Сюжет не загружен. Проверьте data/admin_story.json и нажмите «Сохранить всё» в админке.")
            return
        opts = _admin_settings or {}
        ask_name = opts.get("ask_name", True)
        default_pos = opts.get("sprite_position_default") or "center"
        sprite_effect = opts.get("sprite_effect") or "none"
        prompt_text = opts.get("name_prompt_text") or "Как тебя зовут?"
        default_name = opts.get("default_name") or "Алексей"
        name_len = int(opts.get("name_max_length") or 20)

        scene_id = "start" if "start" in admin_scenes_by_id else list(admin_scenes_by_id.keys())[0]
        scene = admin_scenes_by_id.get(scene_id)
        renpy.scene()
        if scene:
            bg = scene.get("background") or "black"
            try:
                renpy.show(bg)
            except Exception:
                renpy.show("black")
            if scene.get("music"):
                renpy.music.play(scene["music"], fadeout=0.5)
        else:
            renpy.show("black")

        custom_vars = opts.get("custom_variables")
        if not custom_vars or not isinstance(custom_vars, list):
            custom_vars = [{"id": "player_name", "prompt": prompt_text, "default": default_name, "maxLength": name_len}]
        has_player_name = any((x.get("id") or "").strip() == "player_name" for x in custom_vars)
        if not has_player_name:
            custom_vars = [{"id": "player_name", "prompt": prompt_text, "default": default_name, "maxLength": name_len}] + list(custom_vars)
        for v in custom_vars:
            vid = (v.get("id") or "player_name").strip()
            if not vid:
                continue
            vprompt = v.get("prompt") or "Введите значение"
            vdefault = v.get("default") or ""
            vlen = int(v.get("maxLength") or 20)
            if ask_name:
                val = renpy.input(vprompt, default=vdefault, length=vlen).strip() or vdefault
            else:
                val = vdefault
            setattr(store, vid, val)

        shown_sprite = None
        trans_map = {"dissolve": renpy.store.dissolve, "fade": renpy.store.fade, "none": None, "pixellate": renpy.store.pixellate, "move": renpy.store.move}
        while scene_id:
            scene = admin_scenes_by_id.get(scene_id)
            if not scene:
                break
            st = (scene.get("scene_transition") or "").strip().lower()
            if st and st in trans_map:
                renpy.store._scene_show_hide_transition = trans_map[st]
            renpy.scene()
            bg = scene.get("background") or "black"
            try:
                renpy.show(bg)
            except Exception:
                renpy.show("black")
            if scene.get("music"):
                renpy.music.play(scene["music"], fadeout=0.5)
            for d in scene.get("dialogues") or []:
                speaker = d.get("speaker", "narrator")
                text = d.get("text") or ""
                for v in custom_vars:
                    vid = (v.get("id") or "").strip()
                    if vid and hasattr(store, vid):
                        text = text.replace("[" + vid + "]", str(getattr(store, vid)))
                text = text.replace("[player_name]", getattr(store, "player_name", ""))
                char = _get_char(speaker)
                dialogue_sprite = d.get("sprite") or ""
                sprite = _get_sprite(speaker, dialogue_sprite) if speaker not in ("narrator", "mc") else None
                position = d.get("position") or default_pos
                effect = sprite_effect
                if sprite and sprite != shown_sprite:
                    try:
                        if shown_sprite:
                            renpy.hide(shown_sprite)
                        at_list = _get_sprite_at_list(position, effect)
                        renpy.show(sprite, at_list=at_list)
                        shown_sprite = sprite
                    except Exception:
                        shown_sprite = None
                elif not sprite and shown_sprite:
                    renpy.hide(shown_sprite)
                    shown_sprite = None
                renpy.say(char, text)
                new_bg = (d.get("change_background") or "").strip()
                if new_bg:
                    try:
                        renpy.scene()
                        renpy.show(new_bg)
                    except Exception:
                        renpy.show("black")
            choices = scene.get("choices") or []
            if not choices:
                scene_id = None
                continue
            items = [(c.get("text", ""), (c.get("next"), c.get("effects", {}))) for c in choices]
            chosen = renpy.display_menu([(txt, (nxt, eff)) for txt, (nxt, eff) in items])
            if chosen:
                next_id, effects = chosen
                for k, v in (effects or {}).items():
                    try:
                        old = getattr(store, k, None)
                        if old is not None and isinstance(v, (int, float)) and isinstance(old, (int, float)):
                            setattr(store, k, old + v)
                        else:
                            setattr(store, k, v)
                    except Exception:
                        setattr(store, k, v)
                scene_id = next_id or None
            else:
                scene_id = None
        persistent.beaten = True
        renpy.say(None, "Конец.")

label run_admin_story:
    $ run_admin_story()
    return
