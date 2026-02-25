# -*- coding: utf-8 -*-
# ProjectXSchool — Простая админка

style admin_btn:
    background "#4a90d9"
    hover_background "#5aa0e9"
    color "#fff"
    padding (20, 12)
style admin_btn_danger:
    background "#c94a4a"
    hover_background "#e05a5a"
    color "#fff"
    padding (12, 8)
style admin_btn_small:
    background "#3a6a9a"
    hover_background "#4a7aaa"
    color "#fff"
    padding (10, 6)
style admin_section_title:
    size 20
    color "#2d5a8a"
    bold True
style admin_label:
    size 14
    color "#444"
style admin_hint:
    size 12
    color "#888"

screen admin_main():
    tag admin
    modal True
    add Solid("#e8eef4"):
        xsize config.screen_width
        ysize config.screen_height

    vbox:
        xalign 0.5
        yalign 0.0
        xsize 900
        spacing 0

        # Шапка
        frame:
            background "#2d5a8a"
            xsize 900
            padding (25, 15)
            hbox:
                xalign 0.5
                spacing 20
                text "Панель управления игрой" size 24 color "#fff" bold True
                textbutton "Закрыть" action Hide("admin_main"):
                    background "#fff"
                    text_color "#2d5a8a"
                    padding (15, 10)

        null height 20

        viewport:
            scrollbars "vertical"
            mousewheel True
            xsize 880
            ymaximum 600
            vbox:
                spacing 25

                # Секция 1: Сцены (события)
                frame:
                    background "#fff"
                    padding (20, 18)
                    xsize 860
                    vbox:
                        spacing 12
                        text "СЦЕНЫ (события игры)" style "admin_section_title"
                        text "Добавляй сцены, диалоги и выборы. Каждая сцена — один экран." style "admin_hint"
                        null height 8
                        hbox:
                            spacing 10
                            textbutton "+ Добавить сцену" action Function(admin_add_scene) style "admin_btn"
                        null height 10
                        $ scenes = admin_get_story().get("scenes", [])
                        for i, sc in enumerate(scenes):
                            frame:
                                background "#f0f4f8"
                                padding (12, 10)
                                xsize 820
                                hbox:
                                    spacing 15
                                    vbox:
                                        spacing 4
                                        text "Сцена [i+1]: [sc.get('id', '')]" size 15 color "#333" bold True
                                        text "Фон: [sc.get('background', '')]" style "admin_hint"
                                    textbutton "Открыть" action [Function(admin_prepare_scene_editor, i), Show("admin_scene_editor")] style "admin_btn_small"
                                    textbutton "Удалить" action Function(admin_delete_scene, i) style "admin_btn_danger"

                # Секция 2: Персонажи и картинки
                frame:
                    background "#fff"
                    padding (20, 18)
                    xsize 860
                    vbox:
                        spacing 12
                        text "ПЕРСОНАЖИ" style "admin_section_title"
                        text "Имена, цвета, картинки (спрайты) персонажей." style "admin_hint"
                        null height 8
                        hbox:
                            textbutton "+ Добавить персонажа" action Function(admin_add_character) style "admin_btn"
                        null height 10
                        $ chars = admin_get_characters()
                        for i, ch in enumerate(chars):
                            frame:
                                background "#f0f4f8"
                                padding (12, 10)
                                xsize 820
                                hbox:
                                    spacing 15
                                    add Solid(ch.get("color", "#888"), xsize=40, ysize=40)
                                    vbox:
                                        spacing 2
                                        text "[ch.get('name', '')]" size 15 color "#333" bold True
                                        text "[ch.get('id', '')]" style "admin_hint"
                                    textbutton "Открыть" action [Function(admin_prepare_char_editor, i), Show("admin_character_editor", idx=i)] style "admin_btn_small"

                # Секция 3: Фоны
                frame:
                    background "#fff"
                    padding (20, 18)
                    xsize 860
                    vbox:
                        spacing 12
                        text "ФОНЫ (декорации)" style "admin_section_title"
                        text "Фоны сцен. Путь к картинке или цвет." style "admin_hint"
                        null height 8
                        hbox:
                            textbutton "+ Добавить фон" action Function(admin_add_background) style "admin_btn"
                        null height 10
                        $ bgs = admin_get_backgrounds()
                        for i, bg in enumerate(bgs):
                            frame:
                                background "#f0f4f8"
                                padding (12, 10)
                                xsize 820
                                hbox:
                                    spacing 15
                                    add Solid(bg.get("color", "#333"), xsize=80, ysize=50)
                                    text "[bg.get('id', '')]" size 15 color "#333"
                                    text "Файл: [bg.get('file', 'нет')]" style "admin_hint"
                                    textbutton "Открыть" action [Function(admin_prepare_bg_editor, i), Show("admin_background_editor")] style "admin_btn_small"

                # Секция 4: Галерея
                frame:
                    background "#fff"
                    padding (20, 18)
                    xsize 860
                    vbox:
                        spacing 12
                        text "ГАЛЕРЕЯ" style "admin_section_title"
                        text "Картинки, которые игрок открывает в процессе игры." style "admin_hint"
                        null height 8
                        hbox:
                            textbutton "+ Добавить" action Function(admin_add_gallery_item) style "admin_btn"
                        null height 10
                        $ gallery = admin_get_gallery()
                        for i, g in enumerate(gallery):
                            frame:
                                background "#f0f4f8"
                                padding (12, 10)
                                xsize 820
                                hbox:
                                    spacing 15
                                    text "[g.get('id', '')] — [g.get('image', '')]" size 14 color "#333"
                                    textbutton "Открыть" action [Function(admin_prepare_gallery_editor, i), Show("admin_gallery_editor")] style "admin_btn_small"
                                    textbutton "Удалить" action Function(admin_delete_gallery_item, i) style "admin_btn_danger"

                # Кнопки внизу
                null height 15
                frame:
                    background "#2d5a8a"
                    padding (20, 15)
                    xsize 860
                    vbox:
                        spacing 10
                        text "Применить изменения к игре" size 16 color "#fff" bold True
                        text "После редактирования нажми сюда, чтобы новые картинки и фоны подгрузились." style "admin_hint"
                        hbox:
                            spacing 15
                            textbutton "Применить к игре" action Function(admin_apply_to_game) style "admin_btn"
                            textbutton "Открыть папку с данными" action Function(admin_open_data_folder) style "admin_btn_small"
                        if admin_save_message:
                            text "[admin_save_message]" size 14 color "#7fdb7f"

# === РЕДАКТОР СЦЕНЫ ===
screen admin_scene_editor():
    modal True
    zorder 200
    $ scenes = admin_get_story().get("scenes", [])
    $ sc = scenes[admin_edit_idx] if 0 <= admin_edit_idx < len(scenes) else {}
    $ dialogues = sc.get("dialogues", [])
    $ choices = sc.get("choices", [])
    frame:
        xalign 0.5
        yalign 0.5
        xsize 600
        ymaximum 620
        background "#fff"
        padding (25, 20)
        viewport:
            scrollbars "vertical"
            mousewheel True
            vbox:
                spacing 12
                text "Редактировать сцену" size 20 color "#2d5a8a" bold True
                null height 5
                text "Название сцены:" style "admin_label"
                input value VariableInputValue("admin_edit_scene_id") length 50
                text "Фон (из списка фонов):" style "admin_label"
                input value VariableInputValue("admin_edit_scene_bg") length 50
                text "Музыка (путь к файлу):" style "admin_label"
                input value VariableInputValue("admin_edit_scene_music") length 60
                null height 12
                text "Диалоги" size 16 color "#2d5a8a" bold True
                textbutton "+ Добавить фразу" action Function(admin_add_dialogue, admin_edit_idx) style "admin_btn_small"
                for j, d in enumerate(dialogues):
                    frame:
                        background "#f5f8fa"
                        padding (10, 8)
                        xsize 550
                        hbox:
                            spacing 10
                            vbox:
                                xsize 400
                                $ short = (d.get("text", ""))[:50] + ("…" if len(d.get("text", "")) > 50 else "")
                                text "[d.get('speaker', '')]: [short]" size 12 color "#333"
                            textbutton "Ред" action [Function(admin_prepare_dialogue_editor, admin_edit_idx, j), Show("admin_dialogue_editor")] style "admin_btn_small"
                            textbutton "×" action Function(admin_delete_dialogue, admin_edit_idx, j) style "admin_btn_danger"
                null height 12
                text "Выборы (развилки)" size 16 color "#2d5a8a" bold True
                textbutton "+ Добавить выбор" action Function(admin_add_choice, admin_edit_idx) style "admin_btn_small"
                for k, c in enumerate(choices):
                    frame:
                        background "#f5f8fa"
                        padding (10, 8)
                        xsize 550
                        hbox:
                            spacing 10
                            text "[c.get('text', '')] → [c.get('next', '')]" size 12 color "#333" xsize 380
                            textbutton "Ред" action [Function(admin_prepare_choice_editor, admin_edit_idx, k), Show("admin_choice_editor")] style "admin_btn_small"
                            textbutton "×" action Function(admin_delete_choice, admin_edit_idx, k) style "admin_btn_danger"
                null height 15
                hbox:
                    spacing 15
                    textbutton "Сохранить" action [Function(admin_apply_scene_editor), Hide("admin_scene_editor")] style "admin_btn"
                    textbutton "Отмена" action Hide("admin_scene_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_scene_editor")

# === РЕДАКТОР ДИАЛОГА ===
screen admin_dialogue_editor():
    modal True
    zorder 210
    frame:
        xalign 0.5
        yalign 0.5
        xsize 500
        background "#fff"
        padding (25, 20)
        vbox:
            spacing 12
            text "Редактировать фразу" size 18 color "#2d5a8a" bold True
            text "Кто говорит (narrator, elena, anna...):" style "admin_label"
            input value VariableInputValue("admin_edit_dialogue_speaker") length 30
            text "Текст:" style "admin_label"
            input value VariableInputValue("admin_edit_dialogue_text") length 600
            null height 10
            hbox:
                spacing 15
                textbutton "Сохранить" action Function(admin_apply_dialogue_editor) style "admin_btn"
                textbutton "Отмена" action Hide("admin_dialogue_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_dialogue_editor")

# === РЕДАКТОР ВЫБОРА ===
screen admin_choice_editor():
    modal True
    zorder 210
    frame:
        xalign 0.5
        yalign 0.5
        xsize 500
        background "#fff"
        padding (25, 20)
        vbox:
            spacing 12
            text "Редактировать выбор" size 18 color "#2d5a8a" bold True
            text "Текст выбора:" style "admin_label"
            input value VariableInputValue("admin_edit_choice_text") length 150
            text "Куда перейти (название сцены):" style "admin_label"
            input value VariableInputValue("admin_edit_choice_next") length 50
            text "Эффект (JSON, напр. {\"elena_affection\": 1}):" style "admin_label"
            input value VariableInputValue("admin_edit_choice_effects") length 200
            null height 10
            hbox:
                spacing 15
                textbutton "Сохранить" action Function(admin_apply_choice_editor) style "admin_btn"
                textbutton "Отмена" action Hide("admin_choice_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_choice_editor")

# === РЕДАКТОР ПЕРСОНАЖА ===
screen admin_character_editor(idx=0):
    modal True
    zorder 200
    $ chars = admin_get_characters()
    $ ch = chars[idx] if 0 <= idx < len(chars) else {}
    $ imgs = ch.get("images", [])
    frame:
        xalign 0.5
        yalign 0.5
        xsize 560
        ymaximum 550
        background "#fff"
        padding (25, 20)
        viewport:
            scrollbars "vertical"
            mousewheel True
            vbox:
                spacing 12
                text "Редактировать персонажа" size 20 color "#2d5a8a" bold True
                text "Имя:" style "admin_label"
                input value VariableInputValue("admin_edit_char_name") length 30
                text "ID (для кода):" style "admin_label"
                input value VariableInputValue("admin_edit_char_id") length 20
                text "Цвет:" style "admin_label"
                input value VariableInputValue("admin_edit_char_color") length 12
                text "Описание:" style "admin_label"
                input value VariableInputValue("admin_edit_char_bio") length 250
                null height 12
                text "Картинки (спрайты)" size 16 color "#2d5a8a" bold True
                textbutton "+ Добавить картинку" action Function(admin_add_character_image, idx) style "admin_btn_small"
                for j, img in enumerate(imgs):
                    frame:
                        background "#f5f8fa"
                        padding (10, 8)
                        xsize 500
                        hbox:
                            spacing 10
                            vbox:
                                text "[img.get('tag', '')]" size 12 color "#333"
                                text "Файл: [img.get('file', 'не задан')]" style "admin_hint"
                            textbutton "Ред" action [Function(admin_prepare_image_editor, idx, j), Show("admin_image_editor")] style "admin_btn_small"
                            textbutton "×" action Function(admin_delete_character_image, idx, j) style "admin_btn_danger"
                null height 15
                hbox:
                    spacing 15
                    textbutton "Сохранить" action [Function(admin_apply_char_editor), Hide("admin_character_editor")] style "admin_btn"
                    textbutton "Отмена" action Hide("admin_character_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_character_editor")

# === РЕДАКТОР КАРТИНКИ ПЕРСОНАЖА ===
screen admin_image_editor():
    modal True
    zorder 210
    frame:
        xalign 0.5
        yalign 0.5
        xsize 500
        background "#fff"
        padding (25, 20)
        vbox:
            spacing 12
            text "Редактировать картинку" size 18 color "#2d5a8a" bold True
            text "Тег (elena happy, anna neutral):" style "admin_label"
            input value VariableInputValue("admin_edit_img_tag") length 35
            text "Путь к файлу (images/characters/name.png):" style "admin_label"
            hbox:
                spacing 10
                input value VariableInputValue("admin_edit_img_file") length 50
                textbutton "Открыть папку" action Function(admin_open_images_folder, "characters") style "admin_btn_small"
            text "Скопируй картинку в папку и введи путь" style "admin_hint"
            null height 10
            hbox:
                spacing 15
                textbutton "Сохранить" action Function(admin_apply_image_editor) style "admin_btn"
                textbutton "Отмена" action Hide("admin_image_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_image_editor")

# === РЕДАКТОР ФОНА ===
screen admin_background_editor(idx=0):
    modal True
    zorder 200
    frame:
        xalign 0.5
        yalign 0.5
        xsize 460
        background "#fff"
        padding (25, 20)
        vbox:
            spacing 12
            text "Редактировать фон" size 18 color "#2d5a8a" bold True
            text "Название (bg school, bg hallway):" style "admin_label"
            input value VariableInputValue("admin_edit_bg_id") length 30
            text "Цвет (если нет картинки):" style "admin_label"
            input value VariableInputValue("admin_edit_bg_color") length 12
            text "Путь к картинке:" style "admin_label"
            hbox:
                spacing 10
                input value VariableInputValue("admin_edit_bg_file") length 50
                textbutton "Открыть папку" action Function(admin_open_images_folder, "backgrounds") style "admin_btn_small"
            null height 10
            hbox:
                spacing 15
                textbutton "Сохранить" action [Function(admin_apply_bg_editor), Hide("admin_background_editor")] style "admin_btn"
                textbutton "Отмена" action Hide("admin_background_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_background_editor")

# === РЕДАКТОР ГАЛЕРЕИ ===
screen admin_gallery_editor():
    modal True
    zorder 210
    frame:
        xalign 0.5
        yalign 0.5
        xsize 460
        background "#fff"
        padding (25, 20)
        vbox:
            spacing 12
            text "Редактировать элемент галереи" size 18 color "#2d5a8a" bold True
            text "Кнопка галереи:" style "admin_label"
            input value VariableInputValue("admin_edit_gallery_id") length 40
            text "Какая картинка показывается:" style "admin_label"
            input value VariableInputValue("admin_edit_gallery_image") length 50
            text "Когда доступно (persistent.beaten):" style "admin_label"
            input value VariableInputValue("admin_edit_gallery_condition") length 50
            null height 10
            hbox:
                spacing 15
                textbutton "Сохранить" action Function(admin_apply_gallery_editor) style "admin_btn"
                textbutton "Отмена" action Hide("admin_gallery_editor") style "admin_btn_small"
    key "game_menu" action Hide("admin_gallery_editor")
