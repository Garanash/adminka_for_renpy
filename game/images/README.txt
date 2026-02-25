═══════════════════════════════════════════════════════════════
  КАРТИНКИ ДЛЯ PROJECTXSCHOOL
═══════════════════════════════════════════════════════════════

ФОРМАТЫ: PNG, JPG, WebP (PNG предпочтительнее для спрайтов)

СТРУКТУРА ПАПОК:
  game/images/backgrounds/  — фоны (школа, коридор, сад и т.д.)
  game/images/characters/  — спрайты персонажей

ФОНЫ (под текстом, на весь экран):
  - Разрешение: 1280×720 или 1920×1080
  - Положи в game/images/backgrounds/
  - Примеры: school.png, hallway.png, classroom.png, garden.png

СПРАЙТЫ (персонажи, показываются поверх фона):
  - Разрешение: ~600–800 px по высоте
  - Прозрачный фон (PNG с альфой)
  - Положи в game/images/characters/

ИМЕНОВАНИЕ (важно для автоподстановки):
  elena_happy.png    → показ: show elena happy
  elena_neutral.png  → show elena neutral
  anna_neutral.png   → show anna neutral
  maria_shy.png      → show maria shy
  bg_school.png      → scene bg school

После добавления файлов — раскомментируй строки в images.rpy
и закомментируй заглушки Solid().
