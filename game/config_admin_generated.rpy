# -*- coding: utf-8 -*-
# Config из админки — не редактировать вручную

init 999 python:
    config.name = "ProjectXSchool"
    config.version = "0.1.0"
    config.window_title = "KarakuliTeam - XSchool"
    config.screen_width = 1280
    config.screen_height = 720
    config.rollback_enabled = True
    config.allow_skipping = True
    config.has_autosave = False
    config.has_voice = False
    config.gl_clear_color = "#000000"
    _scene_show_hide_transition = fade
    config.enter_transition = fade
    config.exit_transition = pixellate
    config.end_game_transition = move
    config.history_length = 250
    config.history_current_dialogue = True

default preferences.text_cps = 70
default preferences.afm_time = 15
default preferences.transitions = 2
default preferences.skip_unseen = False
