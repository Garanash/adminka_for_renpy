# -*- coding: utf-8 -*-
# Картинки для ProjectXSchool
# Файлы клади в game/images/ — форматы: PNG, JPG, WebP

# ═══════════════════════════════════════════════════════════════
# ЗАГЛУШКИ (цветные прямоугольники) — работают без файлов
# ═══════════════════════════════════════════════════════════════

# Логотип KaraKuli Team при запуске (полностью вписывается в экран, без обрезки)
image splash_logo = Transform("images/karakuli_logo.png", fit="contain", xsize=config.screen_width, ysize=config.screen_height, xpos=0.5, ypos=0.5, xanchor=0.5, yanchor=0.5)

image bg school = Solid("#2c3e50")
image bg hallway = Solid("#34495e")
image bg classroom = Solid("#2c3e50")
image bg courtyard = Solid("#27ae60")
image bg garden = Solid("#1e8449")

# Персонажи задаются только через админку (admin_characters.json)

# Фон меню телефона (тёмный градиент-подобный)
image phone_bg = Solid("#1a1f2e")

# Фон главного меню (переопределяется в images_admin_generated.rpy при сохранении из админки)
image menu_bg = Solid("#1a1a2e")

# ═══════════════════════════════════════════════════════════════
# РЕАЛЬНЫЕ КАРТИНКИ — раскомментируй когда добавишь файлы
# Положи файлы в game/images/backgrounds/ и game/images/characters/
# ═══════════════════════════════════════════════════════════════

# # Фоны (1280×720 или 1920×1080):
# image bg school = "images/backgrounds/school.png"
# image bg hallway = "images/backgrounds/hallway.png"
# image bg classroom = "images/backgrounds/classroom.png"
# image bg courtyard = "images/backgrounds/courtyard.png"
# image bg garden = "images/backgrounds/garden.png"

# # Спрайты (PNG с прозрачностью, ~600–800 px высота):
# image elena happy = "images/characters/elena_happy.png"
# image elena neutral = "images/characters/elena_neutral.png"
# image anna neutral = "images/characters/anna_neutral.png"
# image anna happy = "images/characters/anna_happy.png"
# image maria shy = "images/characters/maria_shy.png"
# image maria happy = "images/characters/maria_happy.png"
