# -*- coding: utf-8 -*-
# ProjectXSchool - Настройки проекта

define config.name = "ProjectXSchool"
define config.version = "0.1.0"
define gui.show_name = True
define config.has_sound = True
define config.has_music = True
define config.has_voice = False
define config.rollback_enabled = True
define config.allow_skipping = True
define config.has_autosave = False
define config.autosave_on_choice = False
define config.autosave_on_quit = False
define config.autosave_slots = 0

define config.screen_width = 1280
define config.screen_height = 720
define config.window_title = "ProjectXSchool - Академия Отношений"

# Ссылка на Boosty (измени на свою)
define boosty_url = "https://boosty.io"

# Размер скриншота для слотов сохранения (подогнан под размер слота 140x95)
define config.thumbnail_width = 140
define config.thumbnail_height = 80

# Плавный переход от заставки к главному меню
define config.end_splash_transition = Dissolve(0.5)

# Минимальное время показа presplash с прогресс-баром
define config.minimum_presplash_time = 1.0

# Включить data/, images/, audio/, сгенерированные файлы в сборку
init python:
    build.classify("game/data/**.json", "archive")
    build.classify("game/images/**", "archive")
    build.classify("game/images_admin_generated.rpy", "archive")
    build.classify("game/config_admin_generated.rpy", "archive")
    build.classify("game/audio/**", "archive")

# Экран при нажатии Escape, быстрое сохранение
init python:
    config.game_menu_action = ShowMenu("game_menu")
    config.quit_action = Quit(confirm=False)
    config.has_quicksave = True
