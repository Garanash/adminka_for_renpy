# -*- coding: utf-8 -*-
# ProjectXSchool - Экраны интерфейса

# Данные контактов для меню телефона
define phone_characters = {
    "elena": {
        "name": "Елена",
        "color": "#ffc8c8",
        "bio": "Рыжеволосая наставница. Любит практику — комплименты, намёки, создание напряжения. Открытая и весёлая.",
        "image": "elena happy",
    },
    "anna": {
        "name": "Анна",
        "color": "#c8ffc8",
        "bio": "Брюнетка, серьёзная и умная. Теория и практика. Библиотека, ролевые сценарии, «полевые» задания.",
        "image": "anna neutral",
    },
    "maria": {
        "name": "Мария",
        "color": "#ffc8ff",
        "bio": "Блондинка, застенчивая. Любит сад, романы, ароматерапию. Учится создавать атмосферу.",
        "image": "maria shy",
    },
}

# Размеры экрана для ограничения модальных окон
define SCREEN_PADDING = 40
define SAVE_GRID_COLS = 4
define SAVE_GRID_ROWS = 2
define SLOT_WIDTH = 140
define SLOT_HEIGHT = 95
define SAVE_GRID_SPACING = 8

screen choice(items):
    vbox:
        style "choice_vbox"
        xalign 0.5
        yalign 0.5
        spacing 18
        for i in items:
            if i.action:
                textbutton i.caption action i.action style "choice_button"
            else:
                text i.caption

screen main_menu():
    tag menu
    fixed:
        xfill True
        yfill True
        add "menu_bg" xsize config.screen_width ysize config.screen_height fit "cover"
    frame:
        style "menu_frame"
        xalign 0.5
        yalign 0.5
        xanchor 0.5
        yanchor 0.5
        vbox:
            xalign 0.5
            spacing 22
            text "[menu_title]" size 44 color "#fff"
            text "[menu_subtitle]" size 20 color "#aaa"
            null height 18
            textbutton "Начать игру" action Start() at button_hover_zoom
            textbutton "Загрузить" action ShowMenu('load') at button_hover_zoom
            textbutton _("Настройки") action ShowMenu('preferences') at button_hover_zoom
            textbutton "Галерея" action ShowMenu('gallery') at button_hover_zoom
            textbutton "Выход" action Quit(confirm=False) at button_hover_zoom

screen game_menu():
    tag menu
    frame:
        style "menu_frame"
        xalign 0.5
        yalign 0.5
        xanchor 0.5
        yanchor 0.5
        vbox:
            xalign 0.5
            spacing 15
            text "Меню" size 32 color "#fff"
            textbutton "Вернуться" action Return()
            textbutton "Сохранить" action ShowMenu('save')
            textbutton "Загрузить" action ShowMenu('load')
            textbutton _("Настройки") action ShowMenu('preferences')
            textbutton "Главное меню" action MainMenu(confirm=False)
            textbutton "Выход" action Quit(confirm=False)

## Кнопка телефона (сверху) — открывает главное меню телефона
screen phone_button():
    zorder 101
    textbutton "📱" action Show("phone"):
        style "phone_button"
        xalign 0.98
        ypos 15

## Главное меню телефона (как экран смартфона)
screen phone():
    zorder 102
    modal True
    add "phone_bg":
        xalign 0.5
        yalign 0.5
        xsize config.screen_width
        ysize config.screen_height
    frame:
        style "phone_frame"
        xalign 0.5
        yalign 0.5
        xsize 420
        ysize 560
        vbox:
            spacing 20
            xalign 0.5
            hbox:
                xalign 0.5
                text "📱" size 32
                null width 15
                text "Телефон" size 24 color "#fff"
                null width 40
                textbutton "✕" action [Hide("phone"), Hide("phone_contacts"), Hide("phone_contact_detail")]
            null height 25
            textbutton "📇 Контакты" action [Hide("phone"), Show("phone_contacts")] xalign 0.5 xminimum 320
            null height 12
            text "Другие приложения появятся позже." size 14 color "#888" xalign 0.5
            null height 40
            textbutton "Закрыть" action [Hide("phone"), Hide("phone_contacts"), Hide("phone_contact_detail")] xalign 0.5

## Экран контактов — только персонажи, с которыми уже познакомились
screen phone_contacts():
    zorder 103
    modal True
    add "phone_bg":
        xalign 0.5
        yalign 0.5
        xsize config.screen_width
        ysize config.screen_height
    frame:
        style "phone_frame"
        xalign 0.5
        yalign 0.5
        xsize 420
        ymaximum 580
        vbox:
            spacing 12
            xalign 0.5
            hbox:
                xalign 0.5
                text "📇 Контакты" size 22 color "#fff"
                null width 25
                textbutton "✕" action Hide("phone_contacts")
            null height 8
            textbutton "← Назад" action [Hide("phone_contacts"), Show("phone")] xalign 0.0
            null height 5
            viewport:
                scrollbars "vertical"
                mousewheel True
                xsize 400
                vbox:
                    spacing 12
                    if met_elena:
                        textbutton "Елена" action Show("phone_contact_detail", contact_id="elena") xalign 0.0 xminimum 360
                        text "Симпатия: [elena_affection]" size 14 color "#aaa" xalign 0.0
                        null height 6
                    if met_anna:
                        textbutton "Анна" action Show("phone_contact_detail", contact_id="anna") xalign 0.0 xminimum 360
                        text "Симпатия: [anna_affection]" size 14 color "#aaa" xalign 0.0
                        null height 6
                    if met_maria:
                        textbutton "Мария" action Show("phone_contact_detail", contact_id="maria") xalign 0.0 xminimum 360
                        text "Симпатия: [maria_affection]" size 14 color "#aaa" xalign 0.0
                        null height 6
                    if not met_elena and not met_anna and not met_maria:
                        text "Познакомься с персонажами в игре, чтобы они появились здесь." size 14 color "#888" xalign 0.5
            null height 10
            textbutton "Закрыть" action [Hide("phone_contacts"), Show("phone")] xalign 0.5

## Детали контакта — биография, фото, написать, позвонить
screen phone_contact_detail(contact_id):
    zorder 104
    modal True
    $ c = phone_characters.get(contact_id, {})
    $ aff = elena_affection if contact_id == "elena" else (anna_affection if contact_id == "anna" else maria_affection)
    add "phone_bg":
        xalign 0.5
        yalign 0.5
        xsize config.screen_width
        ysize config.screen_height
    frame:
        style "phone_frame"
        xalign 0.5
        yalign 0.5
        xsize 420
        ymaximum 580
        vbox:
            spacing 14
            xalign 0.5
            hbox:
                text "[c.get('name', '')]" size 24 color c.get("color", "#fff")
                null width 20
                textbutton "✕" action Hide("phone_contact_detail")
            text "Симпатия: [aff]" size 14 color "#aaa" xalign 0.0
            null height 8
            textbutton "📋 Биография" action Show("phone_contact_bio", contact_id=contact_id) xalign 0.0 xminimum 360
            textbutton "🖼 Фото" action Show("phone_contact_photo", contact_id=contact_id) xalign 0.0 xminimum 360
            textbutton "✉ Написать сообщение" action NullAction() xalign 0.0 xminimum 360
            text "  (скоро)" size 12 color "#666" xalign 0.0
            textbutton "📞 Позвонить" action NullAction() xalign 0.0 xminimum 360
            text "  (скоро)" size 12 color "#666" xalign 0.0
            null height 15
            textbutton "← Назад" action Hide("phone_contact_detail")

## Просмотр биографии контакта
screen phone_contact_bio(contact_id):
    zorder 105
    modal True
    $ c = phone_characters.get(contact_id, {})
    add "phone_bg":
        xalign 0.5
        yalign 0.5
        xsize config.screen_width
        ysize config.screen_height
    frame:
        style "phone_frame"
        xalign 0.5
        yalign 0.5
        xsize 420
        ymaximum 500
        vbox:
            spacing 12
            text "📋 Биография — [c.get('name', '')]" size 20 color c.get("color", "#fff") xalign 0.5
            null height 8
            viewport:
                scrollbars "vertical"
                mousewheel True
                xsize 400
                text c.get("bio", "") size 16 color "#ccc" xalign 0.0
            null height 10
            textbutton "← Назад" action [Hide("phone_contact_bio"), Show("phone_contact_detail", contact_id=contact_id)]

## Просмотр фото контакта
screen phone_contact_photo(contact_id):
    zorder 105
    modal True
    $ c = phone_characters.get(contact_id, {})
    $ img = c.get("image", "elena happy")
    add "phone_bg":
        xalign 0.5
        yalign 0.5
        xsize config.screen_width
        ysize config.screen_height
    frame:
        style "phone_frame"
        xalign 0.5
        yalign 0.5
        xsize 420
        ymaximum 520
        vbox:
            spacing 12
            text "🖼 Фото — [c.get('name', '')]" size 20 color c.get("color", "#fff") xalign 0.5
            null height 8
            add img:
                xalign 0.5
                xsize 380
                ysize 320
            null height 10
            textbutton "← Назад" action [Hide("phone_contact_photo"), Show("phone_contact_detail", contact_id=contact_id)]

## Быстрое меню в игре (внизу экрана)
screen quick_menu():
    zorder 100
    if quick_menu:
        hbox:
            style_prefix "quick"
            xalign 0.5
            yalign 1.0
            textbutton "Б.Сохр" action QuickSave()
            textbutton "Б.Загр" action QuickLoad()
            textbutton "Пропуск" action Skip() alternate Skip(fast=True, confirm=True)
            textbutton "Скрыть" action HideInterface()
            textbutton "Меню" action ShowMenu("game_menu")

default quick_menu = True

init python:
    config.overlay_screens.append("quick_menu")
    config.overlay_screens.append("phone_button")

screen save():
    tag menu
    frame:
        style "menu_frame_small_padding"
        xalign 0.5
        yalign 0.5
        xmaximum min(720, config.screen_width - 60)
        ymaximum min(420, config.screen_height - 60)
        vbox:
            spacing 8
            xalign 0.5
            text "Сохранить игру" size 24 color "#fff" xalign 0.5
            null height 4
            grid SAVE_GRID_COLS SAVE_GRID_ROWS:
                spacing SAVE_GRID_SPACING
                xalign 0.5
                for i in range(1, 9):
                    button:
                        action FileSave(i, confirm=False)
                        xsize SLOT_WIDTH
                        ysize SLOT_HEIGHT
                        has vbox
                        add FileScreenshot(i) xalign 0.5 xsize SLOT_WIDTH ysize int(SLOT_HEIGHT * 0.65) fit "contain"
                        text ("Слот %d" % i) size 11 color "#fff" xalign 0.5
                        text FileTime(i, empty="Пусто") size 9 color "#aaa" xalign 0.5
            null height 6
            textbutton "Назад" action Return() xalign 0.5

screen load():
    tag menu
    frame:
        style "menu_frame_small_padding"
        xalign 0.5
        yalign 0.5
        xmaximum min(720, config.screen_width - 60)
        ymaximum min(420, config.screen_height - 60)
        vbox:
            spacing 8
            xalign 0.5
            text "Загрузить игру" size 24 color "#fff" xalign 0.5
            null height 4
            grid SAVE_GRID_COLS SAVE_GRID_ROWS:
                spacing SAVE_GRID_SPACING
                xalign 0.5
                for i in range(1, 9):
                    button:
                        action FileLoad(i, confirm=False)
                        sensitive FileLoadable(i)
                        xsize SLOT_WIDTH
                        ysize SLOT_HEIGHT
                        has vbox
                        add FileScreenshot(i) xalign 0.5 xsize SLOT_WIDTH ysize int(SLOT_HEIGHT * 0.65) fit "contain"
                        text ("Слот %d" % i) size 11 color "#fff" xalign 0.5
                        text FileTime(i, empty="Пусто") size 9 color "#aaa" xalign 0.5
            null height 6
            textbutton "Назад" action Return() xalign 0.5

screen preferences():
    tag menu
    frame:
        style "menu_frame"
        xalign 0.5
        yalign 0.5
        xmaximum 900
        ymaximum 660
        padding (24, 20)
        vbox:
            spacing 4
            text _("Настройки") size 22 color "#fff" xalign 0.5
            null height 6
            hbox:
                spacing 32
                xalign 0.5
                vbox:
                    spacing 4
                    xsize 400
                    text _("Язык:") size 14 color "#fff" xalign 0.0
                    grid 3 2:
                        spacing 4
                        xalign 0.0
                        textbutton "RU" action Language(None)
                        textbutton "EN" action Language("english")
                        textbutton "FR" action Language("french")
                        textbutton "DE" action Language("german")
                        textbutton "ES" action Language("spanish")
                        textbutton "CN" action Language("chinese_simplified")
                    null height 6
                    text "Режим экрана:" size 14 color "#fff" xalign 0.0
                    hbox:
                        spacing 8
                        textbutton "Окно" action Preference("display", "window")
                        textbutton "Полный экран" action Preference("display", "fullscreen")
                    null height 6
                    text "Пропускать:" size 14 color "#fff" xalign 0.0
                    hbox:
                        spacing 8
                        textbutton "Прочитанное" action Preference("skip", "seen")
                        textbutton "Всё" action Preference("skip", "all")
                vbox:
                    spacing 4
                    xsize 400
                    text "Скорость текста:" size 14 color "#fff" xalign 0.0
                    bar value Preference("text speed") xmaximum 320 ysize 20
                    null height 4
                    text "Автопрокрутка:" size 14 color "#fff" xalign 0.0
                    bar value Preference("auto-forward time") xmaximum 320 ysize 20
                    null height 4
                    text "Громкость музыки:" size 14 color "#fff" xalign 0.0
                    bar value Preference("music volume") xmaximum 320 ysize 20
                    null height 4
                    text "Громкость звуков:" size 14 color "#fff" xalign 0.0
                    bar value Preference("sound volume") xmaximum 320 ysize 20
            null height 12
            textbutton "Назад в меню" action Return() xalign 0.5

screen gallery():
    tag menu
    $ total_items = len(gallery_items)
    $ total_pages = max(1, (total_items + GALLERY_ITEMS_PER_PAGE - 1) // GALLERY_ITEMS_PER_PAGE)
    $ start_idx = gallery_page * GALLERY_ITEMS_PER_PAGE
    $ page_items = list(gallery_items[start_idx:start_idx + GALLERY_ITEMS_PER_PAGE])
    $ page_items += [None] * (GALLERY_ITEMS_PER_PAGE - len(page_items))
    $ cell_w = min(210, (config.screen_width - 80) // GALLERY_COLS - 10)
    $ cell_h = min(130, (config.screen_height - 180) // GALLERY_ROWS - 10)
    
    frame:
        style "menu_frame_small_padding"
        xalign 0.5
        yalign 0.5
        xmaximum min(660, config.screen_width - 60)
        ymaximum min(560, config.screen_height - 60)
        vbox:
            spacing 8
            xalign 0.5
            text "Галерея" size 24 color "#fff" xalign 0.5
            text "Открой изображения, пройдя игру до конца." size 14 color "#aaa" xalign 0.5
            null height 4
            
            grid GALLERY_COLS GALLERY_ROWS:
                spacing 6
                xalign 0.5
                for item in page_items:
                    if item:
                        fixed:
                            xsize cell_w
                            ysize cell_h
                            $ unlocked_thumb = gallery_thumb_unlocked(item[1], cell_w, cell_h)
                            $ locked_thumb = gallery_thumb_locked(item[1], cell_w, cell_h)
                            add g.make_button(item[0], unlocked_thumb, locked_thumb, xalign=0.5, yalign=0.5, xmaximum=cell_w, ymaximum=cell_h)
                    else:
                        null
            
            null height 8
            
            hbox:
                xalign 0.5
                spacing 20
                textbutton "◀" action SetVariable("gallery_page", gallery_page - 1) sensitive (gallery_page > 0)
                text "Стр. [gallery_page + 1] / [total_pages]" size 16 color "#fff" yalign 0.5
                textbutton "▶" action SetVariable("gallery_page", gallery_page + 1) sensitive (gallery_page < total_pages - 1)
            
            null height 8
            textbutton "Назад" action Return() xalign 0.5

screen boosty_prompt():
    modal True
    frame:
        style "menu_frame"
        xalign 0.5
        yalign 0.5
        vbox:
            spacing 25
            text "Спасибо за прохождение!" size 32
            text "Хочешь поддержать проект?" size 22
            text "Переходи на Boosty — там эксклюзивный контент и продолжения!" size 18
            null height 15
            hbox:
                spacing 30
                xalign 0.5
                textbutton "Перейти на Boosty" action [OpenURL(boosty_url), Hide("boosty_prompt"), MainMenu(confirm=False)]
                textbutton "В главное меню" action [Hide("boosty_prompt"), MainMenu(confirm=False)]
