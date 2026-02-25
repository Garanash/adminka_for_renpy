# -*- coding: utf-8 -*-
# ProjectXSchool — Админ-панель для управления контентом игры
# Доступ: Главное меню → Админ-панель (при config.developer) или скрытая кнопка

init -1 python:
    import json
    import os

    def _admin_dir():
        return os.path.join(config.gamedir, "data")
    STORY_FILE = lambda: os.path.join(_admin_dir(), "admin_story.json")
    CHAR_FILE = lambda: os.path.join(_admin_dir(), "admin_characters.json")
    BG_FILE = lambda: os.path.join(_admin_dir(), "admin_backgrounds.json")
    GALLERY_FILE = lambda: os.path.join(_admin_dir(), "admin_gallery.json")

    def admin_load_json(path, default):
        try:
            p = path() if callable(path) else path
            with open(p, "r", encoding="utf-8") as f:
                return json.load(f)
        except:
            return default

    def admin_save_json(path, data):
        try:
            p = path() if callable(path) else path
            d = os.path.dirname(p)
            if d:
                os.makedirs(d, exist_ok=True)
            with open(p, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            return True
        except Exception as e:
            return False

    def admin_get_story():
        return admin_load_json(STORY_FILE, {"scenes": []})

    def admin_save_story(data):
        return admin_save_json(STORY_FILE, data)

    def admin_get_characters():
        return admin_load_json(CHAR_FILE, [])

    def admin_save_characters(data):
        return admin_save_json(CHAR_FILE, data)

    def admin_get_backgrounds():
        return admin_load_json(BG_FILE, [])

    def admin_save_backgrounds(data):
        return admin_save_json(BG_FILE, data)

    def admin_get_gallery():
        return admin_load_json(GALLERY_FILE, [])

    def admin_save_gallery(data):
        return admin_save_json(GALLERY_FILE, data)

default admin_tab = "story"
default admin_selected_scene_idx = 0
default admin_selected_char_idx = 0
default admin_selected_bg_idx = 0
default admin_edit_text = ""
default admin_edit_id = ""
default admin_save_message = ""
default admin_save_success = True
default admin_edit_idx = 0
default admin_edit_scene_id = ""
default admin_edit_scene_bg = ""
default admin_edit_char_name = ""
default admin_edit_char_id = ""
default admin_edit_char_color = ""
default admin_edit_bg_id = ""
default admin_edit_bg_color = ""
default admin_edit_bg_file = ""
default admin_edit_char_bio = ""
default admin_edit_scene_music = ""
default admin_edit_dialogue_idx = 0
default admin_edit_scene_idx = 0
default admin_edit_choice_idx = 0
default admin_edit_char_idx = 0
default admin_edit_img_idx = 0
default admin_edit_img_tag = ""
default admin_edit_img_file = ""
default admin_edit_choice_text = ""
default admin_edit_choice_next = ""
default admin_edit_dialogue_speaker = ""
default admin_edit_dialogue_text = ""
default admin_edit_choice_effects = ""
default admin_edit_gallery_idx = 0
default admin_edit_gallery_id = ""
default admin_edit_gallery_image = ""
default admin_edit_gallery_condition = ""
default admin_graph_modal_idx = 0

init python:
    def admin_add_scene():
        data = admin_get_story()
        scenes = data.get("scenes", [])
        n = len(scenes) + 1
        scenes.append({
            "id": "scene_" + str(n),
            "background": "bg school",
            "music": "",
            "dialogues": [{"speaker": "narrator", "text": "Новый текст диалога."}],
            "choices": [{"text": "Выбор 1", "next": "scene_" + str(n+1), "effects": {}}]
        })
        admin_save_story({"scenes": scenes})
        renpy.restart_interaction()

    def admin_do_save_story():
        store.admin_save_message = "Сюжет сохранён"
        store.admin_save_success = True
        renpy.restart_interaction()

    def admin_delete_scene(idx):
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= idx < len(scenes):
            scenes.pop(idx)
            admin_save_story({"scenes": scenes})
        renpy.restart_interaction()

    def admin_add_character():
        data = admin_get_characters()
        n = len(data) + 1
        data.append({
            "id": "char_" + str(n),
            "name": "Новый персонаж",
            "color": "#ffffff",
            "bio": "Описание персонажа.",
            "images": [{"tag": "new_tag", "file": ""}]
        })
        admin_save_characters(data)
        renpy.restart_interaction()

    def admin_do_save_characters():
        store.admin_save_message = "Персонажи сохранены"
        store.admin_save_success = True
        renpy.restart_interaction()

    def admin_add_background():
        data = admin_get_backgrounds()
        n = len(data) + 1
        data.append({"id": "bg new_" + str(n), "file": "", "color": "#333333"})
        admin_save_backgrounds(data)
        renpy.restart_interaction()

    def admin_do_save_backgrounds():
        store.admin_save_message = "Фоны сохранены"
        store.admin_save_success = True
        renpy.restart_interaction()

    def admin_add_gallery_item():
        data = admin_get_gallery()
        data.append({"id": "new_item", "image": "elena happy", "condition": "persistent.beaten"})
        admin_save_gallery(data)
        renpy.restart_interaction()

    def admin_do_save_gallery():
        store.admin_save_message = "Галерея сохранена"
        store.admin_save_success = True
        renpy.restart_interaction()

    def admin_delete_gallery_item(idx):
        data = admin_get_gallery()
        if 0 <= idx < len(data):
            data.pop(idx)
            admin_save_gallery(data)
        renpy.restart_interaction()

    def admin_prepare_gallery_editor(idx):
        store.admin_edit_gallery_idx = idx
        data = admin_get_gallery()
        if 0 <= idx < len(data):
            g = data[idx]
            store.admin_edit_gallery_id = g.get("id", "")
            store.admin_edit_gallery_image = g.get("image", "")
            store.admin_edit_gallery_condition = g.get("condition", "persistent.beaten")
        else:
            store.admin_edit_gallery_id = ""
            store.admin_edit_gallery_image = ""
            store.admin_edit_gallery_condition = "persistent.beaten"

    def admin_apply_gallery_editor():
        data = admin_get_gallery()
        idx = store.admin_edit_gallery_idx
        if 0 <= idx < len(data) and store.admin_edit_gallery_id:
            data[idx]["id"] = store.admin_edit_gallery_id
            data[idx]["image"] = store.admin_edit_gallery_image
            data[idx]["condition"] = store.admin_edit_gallery_condition
            admin_save_gallery(data)
        renpy.hide_screen("admin_gallery_editor")
        renpy.restart_interaction()

    def admin_open_data_folder():
        import subprocess
        import platform
        path = os.path.join(config.gamedir, "data")
        os.makedirs(path, exist_ok=True)
        try:
            if platform.system() == "Darwin":
                subprocess.Popen(["open", path])
            elif platform.system() == "Windows":
                subprocess.Popen(["explorer", path])
            else:
                subprocess.Popen(["xdg-open", path])
            store.admin_save_message = "Папка data открыта"
        except:
            store.admin_save_message = "Не удалось открыть"
        renpy.restart_interaction()

    def admin_apply_to_game():
        """Регистрирует фоны и персонажей из админ-данных в игре."""
        from store import Solid
        try:
            bgs = admin_get_backgrounds()
            chars = admin_get_characters()
            for bg in bgs:
                bid = bg.get("id", "")
                if not bid:
                    continue
                f = bg.get("file", "").strip()
                if f and renpy.loadable(f):
                    renpy.image(bid, f)
                else:
                    renpy.image(bid, Solid(bg.get("color", "#333333")))
            for ch in chars:
                for img in ch.get("images", []):
                    tag = img.get("tag", "")
                    f = img.get("file", "").strip()
                    if tag:
                        if f and renpy.loadable(f):
                            renpy.image(tag, f)
                        else:
                            renpy.image(tag, Solid(ch.get("color", "#888888")))
            store.admin_save_message = "Данные применены!"
        except Exception as ex:
            store.admin_save_message = "Ошибка: " + str(ex)
        renpy.restart_interaction()

    def admin_prepare_scene_editor(idx):
        store.admin_edit_idx = idx
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= idx < len(scenes):
            sc = scenes[idx]
            store.admin_edit_scene_id = sc.get("id", "")
            store.admin_edit_scene_bg = sc.get("background", "")
            store.admin_edit_scene_music = sc.get("music", "")
        else:
            store.admin_edit_scene_id = ""
            store.admin_edit_scene_bg = ""
            store.admin_edit_scene_music = ""

    def admin_apply_scene_editor():
        data = admin_get_story()
        scenes = data.get("scenes", [])
        idx = store.admin_edit_idx
        if 0 <= idx < len(scenes) and store.admin_edit_scene_id:
            scenes[idx]["id"] = store.admin_edit_scene_id
            scenes[idx]["background"] = store.admin_edit_scene_bg
            scenes[idx]["music"] = store.admin_edit_scene_music
            admin_save_story({"scenes": scenes})
        renpy.hide_screen("admin_scene_editor")

    def admin_add_dialogue(idx):
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= idx < len(scenes):
            dialogues = scenes[idx].get("dialogues", [])
            dialogues.append({"speaker": "narrator", "text": "Новый текст"})
            scenes[idx]["dialogues"] = dialogues
            admin_save_story({"scenes": scenes})
        renpy.restart_interaction()

    def admin_delete_dialogue(scene_idx, dial_idx):
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= scene_idx < len(scenes):
            dialogues = scenes[scene_idx].get("dialogues", [])
            if 0 <= dial_idx < len(dialogues):
                dialogues.pop(dial_idx)
                scenes[scene_idx]["dialogues"] = dialogues
                admin_save_story({"scenes": scenes})
        renpy.restart_interaction()

    def admin_prepare_dialogue_editor(scene_idx, dial_idx):
        store.admin_edit_scene_idx = scene_idx
        store.admin_edit_dialogue_idx = dial_idx
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= scene_idx < len(scenes):
            dialogues = scenes[scene_idx].get("dialogues", [])
            if 0 <= dial_idx < len(dialogues):
                d = dialogues[dial_idx]
                store.admin_edit_dialogue_speaker = d.get("speaker", "narrator")
                store.admin_edit_dialogue_text = d.get("text", "")
            else:
                store.admin_edit_dialogue_speaker = "narrator"
                store.admin_edit_dialogue_text = ""
        else:
            store.admin_edit_dialogue_speaker = "narrator"
            store.admin_edit_dialogue_text = ""

    def admin_apply_dialogue_editor():
        data = admin_get_story()
        scenes = data.get("scenes", [])
        si = store.admin_edit_scene_idx
        di = store.admin_edit_dialogue_idx
        if 0 <= si < len(scenes):
            dialogues = scenes[si].get("dialogues", [])
            if 0 <= di < len(dialogues):
                dialogues[di] = {"speaker": store.admin_edit_dialogue_speaker, "text": store.admin_edit_dialogue_text}
                scenes[si]["dialogues"] = dialogues
                admin_save_story({"scenes": scenes})
        renpy.hide_screen("admin_dialogue_editor")

    def admin_add_choice(idx):
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= idx < len(scenes):
            choices = scenes[idx].get("choices", [])
            choices.append({"text": "Новый выбор", "next": "scene_x", "effects": {}})
            scenes[idx]["choices"] = choices
            admin_save_story({"scenes": scenes})
        renpy.restart_interaction()

    def admin_delete_choice(scene_idx, choice_idx):
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= scene_idx < len(scenes):
            choices = scenes[scene_idx].get("choices", [])
            if 0 <= choice_idx < len(choices):
                choices.pop(choice_idx)
                scenes[scene_idx]["choices"] = choices
                admin_save_story({"scenes": scenes})
        renpy.restart_interaction()

    def admin_prepare_choice_editor(scene_idx, choice_idx):
        store.admin_edit_scene_idx = scene_idx
        store.admin_edit_choice_idx = choice_idx
        data = admin_get_story()
        scenes = data.get("scenes", [])
        if 0 <= scene_idx < len(scenes):
            choices = scenes[scene_idx].get("choices", [])
            if 0 <= choice_idx < len(choices):
                c = choices[choice_idx]
                store.admin_edit_choice_text = c.get("text", "")
                store.admin_edit_choice_next = c.get("next", "")
                eff = c.get("effects", {})
                store.admin_edit_choice_effects = json.dumps(eff, ensure_ascii=False)
            else:
                store.admin_edit_choice_text = ""
                store.admin_edit_choice_next = ""
                store.admin_edit_choice_effects = "{}"
        else:
            store.admin_edit_choice_text = ""
            store.admin_edit_choice_next = ""
            store.admin_edit_choice_effects = "{}"

    def admin_apply_choice_editor():
        data = admin_get_story()
        scenes = data.get("scenes", [])
        si = store.admin_edit_scene_idx
        ci = store.admin_edit_choice_idx
        if 0 <= si < len(scenes):
            choices = scenes[si].get("choices", [])
            if 0 <= ci < len(choices):
                choices[ci]["text"] = store.admin_edit_choice_text
                choices[ci]["next"] = store.admin_edit_choice_next
                try:
                    choices[ci]["effects"] = json.loads(store.admin_edit_choice_effects or "{}")
                except:
                    choices[ci]["effects"] = {}
                admin_save_story({"scenes": scenes})
        renpy.hide_screen("admin_choice_editor")

    def admin_add_character_image(char_idx):
        chars = admin_get_characters()
        if 0 <= char_idx < len(chars):
            imgs = chars[char_idx].get("images", [])
            cid = chars[char_idx].get("id", "char")
            imgs.append({"tag": cid + " new", "file": ""})
            chars[char_idx]["images"] = imgs
            admin_save_characters(chars)
        renpy.restart_interaction()

    def admin_delete_character_image(char_idx, img_idx):
        chars = admin_get_characters()
        if 0 <= char_idx < len(chars):
            imgs = chars[char_idx].get("images", [])
            if 0 <= img_idx < len(imgs):
                imgs.pop(img_idx)
                chars[char_idx]["images"] = imgs
                admin_save_characters(chars)
        renpy.restart_interaction()

    def admin_update_character_image(char_idx, img_idx, tag, file_path):
        chars = admin_get_characters()
        if 0 <= char_idx < len(chars):
            imgs = chars[char_idx].get("images", [])
            if 0 <= img_idx < len(imgs):
                imgs[img_idx]["tag"] = tag
                imgs[img_idx]["file"] = file_path
                chars[char_idx]["images"] = imgs
                admin_save_characters(chars)
        renpy.restart_interaction()

    def admin_prepare_image_editor(char_idx, img_idx):
        store.admin_edit_char_idx = char_idx
        store.admin_edit_img_idx = img_idx
        chars = admin_get_characters()
        if 0 <= char_idx < len(chars):
            imgs = chars[char_idx].get("images", [])
            if 0 <= img_idx < len(imgs):
                store.admin_edit_img_tag = imgs[img_idx].get("tag", "")
                store.admin_edit_img_file = imgs[img_idx].get("file", "")
            else:
                store.admin_edit_img_tag = ""
                store.admin_edit_img_file = ""
        else:
            store.admin_edit_img_tag = ""
            store.admin_edit_img_file = ""

    def admin_apply_image_editor():
        admin_update_character_image(store.admin_edit_char_idx, store.admin_edit_img_idx,
            store.admin_edit_img_tag, store.admin_edit_img_file)
        renpy.hide_screen("admin_image_editor")
        renpy.restart_interaction()

    def admin_open_images_folder(subdir=""):
        """Открывает папку images (или images/characters, images/backgrounds)."""
        import subprocess
        import platform
        folder = os.path.join(config.gamedir, "images", subdir) if subdir else os.path.join(config.gamedir, "images")
        os.makedirs(folder, exist_ok=True)
        try:
            if platform.system() == "Darwin":
                subprocess.Popen(["open", folder])
            elif platform.system() == "Windows":
                subprocess.Popen(["explorer", folder])
            else:
                subprocess.Popen(["xdg-open", folder])
            store.admin_save_message = "Папка открыта"
        except:
            store.admin_save_message = "Не удалось открыть"
        renpy.restart_interaction()

    def admin_prepare_char_editor(idx):
        store.admin_edit_idx = idx
        chars = admin_get_characters()
        if 0 <= idx < len(chars):
            ch = chars[idx]
            store.admin_edit_char_name = ch.get("name", "")
            store.admin_edit_char_id = ch.get("id", "")
            store.admin_edit_char_color = ch.get("color", "#ffffff")
            store.admin_edit_char_bio = ch.get("bio", "")
        else:
            store.admin_edit_char_name = ""
            store.admin_edit_char_id = ""
            store.admin_edit_char_color = "#ffffff"
            store.admin_edit_char_bio = ""

    def admin_apply_char_editor():
        chars = admin_get_characters()
        idx = store.admin_edit_idx
        if 0 <= idx < len(chars) and store.admin_edit_char_id:
            chars[idx]["name"] = store.admin_edit_char_name
            chars[idx]["id"] = store.admin_edit_char_id
            chars[idx]["color"] = store.admin_edit_char_color
            chars[idx]["bio"] = store.admin_edit_char_bio
            admin_save_characters(chars)
        renpy.hide_screen("admin_character_editor")

    def admin_prepare_bg_editor(idx):
        store.admin_edit_idx = idx
        bgs = admin_get_backgrounds()
        if 0 <= idx < len(bgs):
            bg = bgs[idx]
            store.admin_edit_bg_id = bg.get("id", "")
            store.admin_edit_bg_color = bg.get("color", "#333333")
            store.admin_edit_bg_file = bg.get("file", "")
        else:
            store.admin_edit_bg_id = ""
            store.admin_edit_bg_color = "#333333"
            store.admin_edit_bg_file = ""

    def admin_apply_bg_editor():
        bgs = admin_get_backgrounds()
        idx = store.admin_edit_idx
        if 0 <= idx < len(bgs) and store.admin_edit_bg_id:
            bgs[idx]["id"] = store.admin_edit_bg_id
            bgs[idx]["color"] = store.admin_edit_bg_color
            bgs[idx]["file"] = store.admin_edit_bg_file
            admin_save_backgrounds(bgs)
        renpy.hide_screen("admin_background_editor")

    def admin_graph_speakers(scene):
        """Список уникальных спикеров в сцене (с кем говоришь)."""
        seen = set()
        out = []
        for d in scene.get("dialogues", []):
            sp = d.get("speaker", "narrator")
            if sp and sp not in seen:
                seen.add(sp)
                out.append(sp)
        return out

    def admin_get_char_display(speaker_id):
        """Имя персонажа по ID или сам ID."""
        if not speaker_id or speaker_id == "narrator":
            return "Рассказчик"
        for ch in admin_get_characters():
            if ch.get("id", "") == speaker_id:
                return ch.get("name", speaker_id)
        return speaker_id

    def admin_get_char_color(speaker_id):
        """Цвет персонажа по ID."""
        for ch in admin_get_characters():
            if ch.get("id", "") == speaker_id:
                return ch.get("color", "#c9d1d9")
        return "#c9d1d9"

    def admin_graph_scene_idx_by_id(scene_id):
        """Индекс сцены по ID."""
        scenes = admin_get_story().get("scenes", [])
        for i, s in enumerate(scenes):
            if s.get("id", "") == scene_id:
                return i
        return -1

    def admin_graph_bg_color(bg_id):
        """Цвет фона по ID."""
        for b in admin_get_backgrounds():
            if b.get("id", "") == bg_id:
                return b.get("color", "#333333")
        return "#333333"

    NODE_W = 130
    NODE_H = 52
    ROW_GAP = 75
    COL_GAP = 90

    def admin_graph_compute_layout():
        """Вычисляет позиции узлов (сцен) и рёбер (выборов). BFS от первой сцены."""
        import math
        story = admin_get_story()
        scenes = story.get("scenes", [])
        sid_to_idx = {s.get("id", ""): i for i, s in enumerate(scenes)}
        if not scenes:
            return [], [], {}

        # BFS: row для каждой сцены
        start_idx = 0
        row_by_idx = {start_idx: 0}
        queue = [start_idx]
        while queue:
            idx = queue.pop(0)
            sc = scenes[idx]
            r = row_by_idx[idx]
            for ch in sc.get("choices", []):
                nxt = ch.get("next", "")
                nidx = sid_to_idx.get(nxt, -1)
                if nidx >= 0 and nidx not in row_by_idx:
                    row_by_idx[nidx] = r + 1
                    queue.append(nidx)
        # Сцены без вхождений — добавляем в конец
        for i in range(len(scenes)):
            if i not in row_by_idx:
                row_by_idx[i] = max(row_by_idx.values()) + 1 if row_by_idx else 0

        # Группируем по рядам
        rows = {}
        for idx, r in row_by_idx.items():
            rows.setdefault(r, []).append(idx)
        for r in sorted(rows):
            rows[r] = sorted(rows[r])

        # Позиции узлов
        pos = {}
        for r, indices in sorted(rows.items()):
            n = len(indices)
            total_w = n * NODE_W + (n - 1) * COL_GAP if n > 1 else NODE_W
            start_x = (1100 - total_w) / 2 + 30  # центрируем
            for j, idx in enumerate(indices):
                x = start_x + j * (NODE_W + COL_GAP)
                y = 30 + r * (NODE_H + ROW_GAP)
                pos[idx] = (int(x), int(y))

        # Рёбра: from_idx -> to_idx с текстом выбора
        edges = []
        for i, sc in enumerate(scenes):
            if i not in pos:
                continue
            x1, y1 = pos[i]
            cx1 = x1 + NODE_W / 2
            cy1 = y1 + NODE_H / 2
            for k, ch in enumerate(sc.get("choices", [])):
                nxt = ch.get("next", "")
                j = sid_to_idx.get(nxt, -1)
                if j >= 0 and j in pos:
                    x2, y2 = pos[j]
                    cx2 = x2 + NODE_W / 2
                    cy2 = y2 + NODE_H / 2
                    edges.append({
                        "from_idx": i, "to_idx": j,
                        "x1": cx1, "y1": cy1, "x2": cx2, "y2": cy2,
                        "text": ch.get("text", ""),
                        "choice_idx": k,
                        "effects": ch.get("effects", {})
                    })

        nodes = []
        max_x = 30
        max_y = 30
        for idx, sc in enumerate(scenes):
            if idx in pos:
                x, y = pos[idx]
                nodes.append({
                    "idx": idx, "id": sc.get("id", ""),
                    "x": x, "y": y,
                    "scene": sc,
                    "bg_color": admin_graph_bg_color(sc.get("background", ""))
                })
                max_x = max(max_x, x + NODE_W + 30)
                max_y = max(max_y, y + NODE_H + 30)
        return nodes, edges, {"width": max_x, "height": max_y}

    def admin_graph_edge_displayable(x1, y1, x2, y2, color="#3fb950"):
        """Создаёт Ren'Py displayable линии между двумя точками."""
        import math
        from renpy.display.transform import Transform
        dx = x2 - x1
        dy = y2 - y1
        length = max(1, math.sqrt(dx * dx + dy * dy))
        angle = math.degrees(math.atan2(dy, dx))
        line = Solid(color, xsize=int(length), ysize=3)
        return Transform(line, anchor=(0, 0.5), xpos=int(x1), ypos=int(y1), rotate=angle)

    def admin_prepare_graph_node_modal(idx):
        """Подготавливает и открывает модальное окно узла графа."""
        store.admin_graph_modal_idx = idx

