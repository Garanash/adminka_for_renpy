# -*- coding: utf-8 -*-
# ProjectXSchool - Стили интерфейса
# DejaVuSans поддерживает кириллицу (из renpy/common)

define gui.text_font = "DejaVuSans.ttf"
define gui.text_size = 24
define gui.name_text_font = "DejaVuSans-Bold.ttf"
define gui.name_text_size = 26

style default:
    font gui.text_font
    size gui.text_size
    color "#fff"

style say_dialogue:
    font gui.text_font
    size gui.text_size
    color "#fff"

style say_label:
    font gui.name_text_font
    size gui.name_text_size

style mm_root:
    xalign 0.5
    yalign 0.5
    background "#000000"

style gm_root:
    xalign 0.5
    yalign 0.5
    background "#000000"

transform button_hover_zoom:
    on hover:
        linear 0.12 zoom 1.04
    on idle:
        linear 0.12 zoom 1.0

style button:
    background None
    hover_background "#50ffffff"
    padding (20, 10)
    xalign 0.5

style button_text:
    size 28
    color "#fff"
    hover_color "#fff"
    selected_color "#c8ffc8"

style menu_frame:
    background None
    padding (35, 35)
    xminimum 450
    yminimum 250
    xalign 0.5
    yalign 0.5

style phone_frame:
    background "#80202030"
    padding (30, 25)
    xalign 0.5
    yalign 0.5
    xminimum 400

style menu_frame_small_padding:
    background None
    padding (25, 25)
    xalign 0.5
    yalign 0.5

style choice_vbox:
    xalign 0.5
    yalign 0.5

style choice_button:
    background None
    hover_background "#50ffffff"
    padding (30, 15)
    xalign 0.5
    xminimum 450

style choice_button_text:
    size 24
    color "#fff"
    text_align 0.5

style bar:
    base_bar Solid("#4a4a6a")
    thumb Solid("#e0e0e0")
    ysize 24
    xmaximum 320

style vscrollbar:
    base_bar Solid("#3a3a5a")
    thumb Solid("#6a6a8a")
    xsize 16

style quick_menu is hbox
style quick_button:
    background None
    hover_background "#50ffffff"
    padding (12, 8)
    margin (2, 0)
style quick_button_text:
    size 14
    color "#fff"

style phone_button:
    background None
    hover_background "#50ffffff"
    padding (8, 4)
style phone_button_text:
    size 26
    color "#fff"
