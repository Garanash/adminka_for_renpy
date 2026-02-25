# -*- coding: utf-8 -*-
# Настройки меню и стилей из админки (admin_settings.json)

init 999 python:
    import json
    opts = {}
    if renpy.loadable("data/admin_settings.json"):
        try:
            with renpy.open_file("data/admin_settings.json", encoding="utf-8") as f:
                opts = json.load(f)
        except Exception:
            pass

    store.menu_title = opts.get("menu_title") or "ProjectXSchool"
    store.menu_subtitle = opts.get("menu_subtitle") or "Академия Отношений"

    text_color = opts.get("text_color") or "#ffffff"
    text_size = int(opts.get("text_size") or 24)
    name_text_color = opts.get("name_text_color") or "#ffffff"
    name_text_size = int(opts.get("name_text_size") or 26)
    def _safe_font(name, default="DejaVuSans.ttf"):
        if not name or not isinstance(name, str):
            return default
        name = name.strip()
        if not name:
            return default
        valid = ("DejaVuSans.ttf", "DejaVuSans-Bold.ttf", "DejaVuSans-Oblique.ttf", "DejaVuSansCondensed.ttf")
        if name in valid:
            return name
        if (name.endswith(".ttf") or name.endswith(".otf")) and renpy.loadable(name):
            return name
        return default
    text_font = _safe_font(opts.get("text_font"), "DejaVuSans.ttf")
    name_text_font = _safe_font(opts.get("name_text_font"), "DejaVuSans-Bold.ttf")
    btn_hover_bg = opts.get("button_hover_background") or "#50ffffff"
    btn_hover_color = opts.get("button_hover_color") or "#ffffff"
    btn_sel_color = opts.get("button_selected_color") or "#c8ffc8"
    choice_hover_bg = opts.get("choice_hover_background") or "#50ffffff"
    choice_hover_color = opts.get("choice_hover_color") or "#ffffff"

    style.default.color = text_color
    style.default.size = text_size
    style.default.font = text_font
    style.say_dialogue.color = text_color
    style.say_dialogue.size = text_size
    style.say_dialogue.font = text_font
    style.say_label.color = name_text_color
    style.say_label.size = name_text_size
    style.say_label.font = name_text_font
    style.button.hover_background = Solid(btn_hover_bg)
    style.button_text.hover_color = btn_hover_color
    style.button_text.selected_color = btn_sel_color
    style.choice_button.hover_background = Solid(choice_hover_bg)
    style.choice_button_text.color = choice_hover_color
    style.choice_button_text.hover_color = choice_hover_color
    style.quick_button.hover_background = Solid(btn_hover_bg)
    style.quick_button_text.color = btn_hover_color
    style.phone_button.hover_background = Solid(btn_hover_bg)
    style.phone_button_text.color = btn_hover_color

default menu_title = "ProjectXSchool"
default menu_subtitle = "Академия Отношений"
