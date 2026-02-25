# -*- coding: utf-8 -*-
# ProjectXSchool - Романтическая визуальная новелла (20-30 мин)
# Академия отношений — школа искусства общения и романтики

# ═══════════════════════════════════════════════════════════════
# ЗАСТАВКА ПРИ ЗАПУСКЕ (гифка/видео → меню)
# Положи intro.webm или intro.ogv в game/video/
# GIF конвертируй в WebM: ezgif.com или cloudconvert.com
# ═══════════════════════════════════════════════════════════════

label splashscreen:
    scene black
    if renpy.loadable("video/intro.webm"):
        $ renpy.movie_cutscene("video/intro.webm", delay=None, stop_music=True)
    elif renpy.loadable("video/intro.ogv"):
        $ renpy.movie_cutscene("video/intro.ogv", delay=None, stop_music=True)
    else:
        show splash_logo at splash_center with dissolve
        pause 4
        hide splash_logo with dissolve
        pause 0.5
    return

transform splash_center:
    xalign 0.5
    yalign 0.5

# Явный показ главного меню (Ren'Py ищет этот label после заставки)
label main_menu:
    call screen main_menu
    return

define mc = Character('[player_name]', color="#c8c8ff")
define elena = Character('Елена', color="#ffc8c8")
define anna = Character('Анна', color="#c8ffc8")
define maria = Character('Мария', color="#ffc8ff")
define headmaster = Character('Директор', color="#ffffc8")
define victor = Character('Виктор', color="#ffaa00")

# Переменные
default elena_affection = 0
default anna_affection = 0
default maria_affection = 0
default reputation = 0
default met_elena = False
default met_anna = False
default met_maria = False
default week = 1
default day = 1

label start:
    if admin_scenes_by_id:
        jump run_admin_story

    scene bg school
    "Добро пожаловать в Академию Отношений — элитную школу, где студенты изучают искусство общения, флирта и романтики."

    "Ты только что перевёлся сюда. Говорят, выпускники этой академии никогда не бывают одиноки..."

    python:
        player_name = renpy.input("Как тебя зовут?", default="Алексей", length=20)
        player_name = player_name.strip() or "Алексей"

    headmaster "Ну что же, [player_name], добро пожаловать! Выбери себе наставницу — она проведёт тебя по школе."

    menu:
        "Подойти к рыжеволосой девушке у окна":
            $ elena_affection += 1
            jump meet_elena
        "Познакомиться с брюнеткой за столом":
            $ anna_affection += 1
            jump meet_anna
        "Обратить внимание на блондинку с книгами":
            $ maria_affection += 1
            jump meet_maria

label meet_elena:
    show elena happy
    elena "О, новый ученик! Я Елена. Рада познакомиться!"
    elena "Ты выбрал самый интересный курс — у нас тут каждый день что-то происходит."
    mc "Рад быть здесь. Что обычно происходит на занятиях?"
    elena "О, мы учимся читать намёки, правильно делать комплименты, создавать напряжение..."
    elena "В общем, всё то, что делает общение особенным. А ещё у нас есть бассейн, библиотека, даже крыша — там иногда проводят неофициальные вечеринки."
    mc "Звучит разнообразно."
    elena "Ещё как! Заходи в любой кабинет — везде свои «специализации». Я больше по практике, если что."
    $ met_elena = True
    $ reputation += 5
    jump common_hallway

label meet_anna:
    show anna neutral
    anna "Привет. Я Анна. Вижу, ты один из новых."
    mc "Да, только перевёлся. Как тут у вас?"
    anna "Серьёзно. Если хочешь преуспеть — придётся учиться. Не всем это даётся."
    anna "У нас теория и практика. Библиотека, кабинеты для ролевых сценариев, даже выходы в город для «полевых» заданий."
    mc "Полевые задания?"
    anna "Свидания с незнакомцами. Оценивание. Обратная связь. Всё по-научному."
    anna "Но я могу помочь, если захочешь."
    mc "Спасибо, буду иметь в виду."
    $ met_anna = True
    $ reputation += 3
    jump common_hallway

label meet_maria:
    show maria shy
    maria "Ой! Ты... ты ко мне?"
    mc "Да, хотел познакомиться. Я [player_name]."
    maria "Я Мария. Я... я немного застенчива, честно говоря."
    maria "Но эта школа уже помогла мне. У нас столько всего — сад, где можно гулять, читальня с романами, кабинет ароматерапии..."
    mc "Ароматерапия в школе отношений?"
    maria "Да! Запахи влияют на настроение. Мы учимся создавать атмосферу. Звучит странно, но работает."
    maria "Может, и тебе поможет!"
    mc "Надеюсь на это."
    $ met_maria = True
    $ reputation += 4
    jump common_hallway

label common_hallway:
    scene bg hallway
    "Первый день в Академии подошёл к концу. Ты прошёл по коридорам, заглянул в несколько кабинетов."

    "Завтра начинаются настоящие занятия. Интересно, куда приведёт тебя этот путь?"

    menu:
        "Подумать о Елене":
            $ elena_affection += 1
            "Ты вспоминаешь улыбку Елены. Кажется, с ней будет весело."
        "Подумать об Анне":
            $ anna_affection += 1
            "Анна казалась такой уверенной. Наверное, у неё можно многому научиться."
        "Подумать о Марии":
            $ maria_affection += 1
            "Мария была такой милой и застенчивой. Хочется узнать её получше."

    jump day_two

# ═══════════════════════════════════════════════════════════════
# НЕДЕЛЯ 1 — ДЕНЬ 2
# ═══════════════════════════════════════════════════════════════

label day_two:
    $ day = 2
    scene bg classroom
    "Второй день. Занятие по «Искусству комплиментов»."

    headmaster "Сегодня каждый попрактикуется в комплиментах. Выберите партнёра!"

    if elena_affection >= anna_affection and elena_affection >= maria_affection:
        show elena happy
        elena "Давай со мной! Я покажу, как это делается."
        jump practice_elena
    elif anna_affection >= elena_affection and anna_affection >= maria_affection:
        show anna neutral
        anna "Ты. Пойдём."
        jump practice_anna
    else:
        show maria shy
        maria "Может... может, мы вместе? Если тебе не сложно..."
        jump practice_maria

label practice_elena:
    elena "Сделай мне комплимент. Настоящий, от души."
    menu:
        "У тебя потрясающая улыбка":
            $ elena_affection += 2
            elena "Ммм, неплохо! Ты уже учишься."
        "Ты выглядишь сегодня особенно":
            $ elena_affection += 1
            elena "«Особенно»? Нужно быть конкретнее, милый."
        "Мне нравится твоя энергия":
            $ elena_affection += 2
            elena "Вот это да! Очень приятно слышать."
    jump evening_choice_day2

label practice_anna:
    anna "Комплименты — это не лесть. Покажи, что ты заметил нечто особенное."
    menu:
        "Ты уверена в себе — это привлекательно":
            $ anna_affection += 2
            anna "Хм. Ты внимателен. Неплохо."
        "Красивая":
            $ anna_affection += 0
            anna "Слишком общо. Попробуй ещё раз — в другой раз."
        "Мне нравится, как ты говоришь — чётко и по делу":
            $ anna_affection += 2
            anna "Ты слушаешь. Редкое качество."
    jump evening_choice_day2

label practice_maria:
    maria "Я... я буду стараться не смущаться. Говори."
    menu:
        "В тебе есть какая-то тёплая искренность":
            $ maria_affection += 2
            maria "Правда? Спасибо... это очень приятно."
        "Ты милая":
            $ maria_affection += 1
            maria "Ну... спасибо. Простое, но приятное."
        "Твоя застенчивость — это очаровательно":
            $ maria_affection += 2
            maria "Ой! Я... не знала, что это может нравиться."
    jump evening_choice_day2

label evening_choice_day2:
    scene bg courtyard
    "После занятий тебя ждёт вечер в академии. Куда пойти?"

    menu:
        "Пригласить Елену погулять" if elena_affection >= 2:
            jump date_elena
        "Пригласить Анну погулять" if anna_affection >= 2:
            jump date_anna
        "Пригласить Марию погулять" if maria_affection >= 2:
            jump date_maria
        "Пойти в библиотеку — почитать":
            jump library_day2
        "Пойти один — изучить территорию":
            jump explore_alone

label date_elena:
    show elena happy
    elena "Прогулка? С удовольствием!"
    scene bg garden
    "Вы гуляете по саду академии. Елена рассказывает забавные истории."
    elena "Один раз на уроке «Языка тела» студенты сидели спиной к спине и угадывали эмоции..."
    elena "Получился полный хаос! Но весело."
    mc "Похоже, здесь никогда не скучно."
    elena "Точно! И знаешь что? Мне нравится, как ты общаешься. Непринуждённо."
    $ elena_affection += 2
    jump day_three

label date_anna:
    show anna neutral
    anna "Прогулка. Хорошо."
    scene bg garden
    "Вы идёте по аллее. Анна молчалива, но не недружелюбна."
    anna "Я не из тех, кто болтает без дела. Но... тебе удалось меня заинтересовать."
    mc "Чем же?"
    anna "Ты не пытаешься произвести впечатление. Просто... ты есть. Это редкость."
    $ anna_affection += 2
    jump day_three

label date_maria:
    show maria shy
    maria "Со мной? Правда? Я... да, с радостью!"
    scene bg garden
    "В саду Мария постепенно расслабляется. Она показывает тебе любимую скамейку."
    maria "Я люблю сидеть здесь и читать. Здесь тихо."
    mc "А что читаешь?"
    maria "Романы. Там всё так идеально. Хотя в жизни, наверное, иначе."
    mc "Может, не всегда. Иногда реальность бывает лучше."
    maria "Ты думаешь? Мне нравится, когда ты так говоришь."
    $ maria_affection += 2
    jump day_three

label library_day2:
    scene bg classroom
    "В библиотеке ты находишь полки с книгами по психологии отношений."
    "Пара часов чтения — и ты узнаёшь кое-что полезное о языке жестов."
    $ reputation += 2
    jump day_three

label explore_alone:
    scene bg garden
    "Ты гуляешь по территории один. Красивый сад, тихие уголки, беседка в глубине..."
    "В следующий раз стоит кого-нибудь пригласить."
    jump day_three

# ═══════════════════════════════════════════════════════════════
# НЕДЕЛЯ 1 — ДЕНЬ 3
# ═══════════════════════════════════════════════════════════════

label day_three:
    $ day = 3
    scene bg classroom
    "День третий. Новое занятие — «Чтение языка тела»."

    headmaster "Сегодня вы будете работать в парах. Один показывает эмоцию без слов, другой угадывает."

    menu:
        "Выбрать Елену":
            $ elena_affection += 1
            jump bodylang_elena
        "Выбрать Анну":
            $ anna_affection += 1
            jump bodylang_anna
        "Выбрать Марию":
            $ maria_affection += 1
            jump bodylang_maria

label bodylang_elena:
    show elena happy
    elena "Отлично! Я покажу, ты угадывай."
    "Елена изображает радость, затем грусть, затем интерес. Ты угадываешь почти всё."
    elena "Ты неплохо читаешь людей. Продолжай в том же духе!"
    $ elena_affection += 2
    jump day_three_evening

label bodylang_anna:
    show anna neutral
    anna "Серьёзный подход. Смотри внимательно."
    "Анна демонстрирует эмоции сдержанно, но выразительно. Ты справляешься."
    anna "Ты наблюдателен. Это ценно."
    $ anna_affection += 2
    jump day_three_evening

label bodylang_maria:
    show maria shy
    maria "Я... постараюсь быть понятной."
    "Мария робко, но точно показывает эмоции. Ты угадываешь каждую."
    maria "Ты правда понимаешь! Это так приятно..."
    $ maria_affection += 2
    jump day_three_evening

label day_three_evening:
    scene bg courtyard
    "Вечер. В коридоре висит объявление: завтра практическое занятие «Свидание с незнакомцем» — нужно записаться в пары."

    menu:
        "Записаться с Еленой" if elena_affection >= 3:
            $ elena_affection += 1
            jump pair_elena
        "Записаться с Анной" if anna_affection >= 3:
            $ anna_affection += 1
            jump pair_anna
        "Записаться с Марией" if maria_affection >= 3:
            $ maria_affection += 1
            jump pair_maria
        "Пропустить — посмотрю со стороны":
            jump day_four

label pair_elena:
    elena "Свидание по заданию? Давай! Будет весело."
    jump day_four

label pair_anna:
    anna "Рациональный выбор. Я подготовлюсь."
    jump day_four

label pair_maria:
    maria "Со мной? Я... да, давай попробуем. Вдвоём будет спокойнее."
    jump day_four

# ═══════════════════════════════════════════════════════════════
# НЕДЕЛЯ 1 — ДЕНЬ 4. ПРАКТИКА «СВИДАНИЕ»
# ═══════════════════════════════════════════════════════════════

label day_four:
    $ day = 4
    scene bg garden
    "День четвертый. Практическое занятие: симуляция свидания в саду."

    "Парам раздали сценарии. Ты и твой напарник должны сыграть «идеальное первое свидание»."

    if elena_affection >= anna_affection and elena_affection >= maria_affection:
        show elena happy
        elena "Окей, мы — пара на первом свидании. Ты пригласил меня в кафе, но мы в саду. Импровизируем!"
        jump fake_date_elena
    elif anna_affection >= elena_affection and anna_affection >= maria_affection:
        show anna neutral
        anna "Сценарий: знакомство, общие темы, комплимент, прощание. Начинаем."
        jump fake_date_anna
    else:
        show maria shy
        maria "Мне страшновато... но с тобой легче. Давай сделаем вид, что мы только что встретились."
        jump fake_date_maria

label fake_date_elena:
    elena "Итак, мы встретились в кафе. Ты что-то заказываешь мне?"
    menu:
        "«Кофе с твоим любимым сиропом — угадал?»":
            $ elena_affection += 2
            elena "Ха! Шаловливо. Мне нравится."
        "«Что бы ты хотела?»":
            $ elena_affection += 1
            elena "Вежливо. Но можно было рискнуть и угадать!"
        "«Двойной эспрессо. Как ты — крепкая и бодрящая.»":
            $ elena_affection += 3
            elena "Вау! Ты явно учился. Очень мило!"
    jump fake_date_end

label fake_date_anna:
    anna "Ты пригласил меня. С чего начнёшь разговор?"
    menu:
        "«Расскажи, чем занимаешься.»":
            $ anna_affection += 1
            anna "Деловой подход. Приемлемо."
        "«Мне интересно, что для тебя важно в людях.»":
            $ anna_affection += 2
            anna "Глубокий вопрос. Неожиданно."
        "«Я заметил тебя сразу. Хотел узнать лучше.»":
            $ anna_affection += 2
            anna "Прямо. Честно. Уважаю."
    jump fake_date_end

label fake_date_maria:
    maria "Ты... подошёл ко мне. Я сидела одна с книгой. Что ты скажешь?"
    menu:
        "«Можно присоединиться?»":
            $ maria_affection += 1
            maria "Мило... да, конечно."
        "«Что читаешь? Я искал того, с кем можно поговорить о книгах.»":
            $ maria_affection += 3
            maria "Ты заметил книгу! Мне так приятно..."
        "«Ты выглядишь так, словно ищешь тихое место. Я тоже.»":
            $ maria_affection += 2
            maria "Ты понимаешь. Редко кто понимает."
    jump fake_date_end

label fake_date_end:
    headmaster "Отлично! Пары, занятие окончено. Завтра — свободный день, фестиваль в саду."
    $ reputation += 5
    jump day_five

# ═══════════════════════════════════════════════════════════════
# НЕДЕЛЯ 1 — ДЕНЬ 5. ФЕСТИВАЛЬ
# ═══════════════════════════════════════════════════════════════

label day_five:
    $ day = 5
    scene bg courtyard
    "День пятый. Фестиваль Академии — в саду установлены палатки, музыка, угощения."

    "Кого пригласить провести фестиваль вместе?"

    menu:
        "Найти Елену":
            jump festival_elena
        "Найти Анну":
            jump festival_anna
        "Найти Марию":
            jump festival_maria
        "Погулять по фестивалю одному — познакомиться с другими":
            jump festival_alone

label festival_elena:
    show elena happy
    elena "Ты здесь! Пойдём, покажу всё самое интересное!"
    scene bg garden
    "Елена тянет тебя от палатки к палатке. Гадание, мини-концерт, фотозона..."
    elena "Смотри, тут учат танцевать! Давай попробуем?"
    menu:
        "«С удовольствием!»":
            $ elena_affection += 2
            "Вы кружитесь под музыку. Елена смеётся. Рядом с ней легко."
        "«Я не умею, буду на тебя смотреть.»":
            $ elena_affection += 1
            elena "Скромник! Ладно, тогда я покажу."
        "«Только если ты ведёшь.»":
            $ elena_affection += 2
            elena "Смелый! Мне нравится."
    jump week_one_end

label festival_anna:
    show anna neutral
    anna "Ты. Прогуляемся."
    scene bg garden
    "Вы идёте по аллее. Анна мало говорит, но иногда указывает на интересное."
    anna "Вон там — кабинет ароматов. Хочешь зайти?"
    menu:
        "«Да, интересно.»":
            $ anna_affection += 1
            "Вы нюхаете ароматы. Анна неожиданно улыбается: «Этот напоминает лес.»"
        "«Только если ты покажешь свой любимый.»":
            $ anna_affection += 2
            anna "Ты умеешь задавать вопросы. Хорошо."
        "«Я бы предпочёл просто гулять с тобой.»":
            $ anna_affection += 2
            anna "Прямо. Мне это нравится."
    jump week_one_end

label festival_maria:
    show maria shy
    maria "Ты пришёл... Я боялась, что ни с кем не получится."
    scene bg garden
    "Мария ведёт тебя к тихой беседке. «Здесь меньше людей.»"
    maria "Может, почитаем вслух? Я принесла книгу."
    menu:
        "«С удовольствием послушаю.»":
            $ maria_affection += 2
            maria "Правда? Спасибо... Ты всегда такой внимательный."
        "«А давай по очереди — ты страницу, я страницу.»":
            $ maria_affection += 3
            maria "Вместе? Я... я бы хотела. Очень."
        "«Давай лучше просто поговорим. О чём угодно.»":
            $ maria_affection += 1
            maria "Хорошо... Правда, я не очень умею."
    jump week_one_end

label festival_alone:
    scene bg garden
    "Ты знакомишься с другими студентами. Один парень представляется Виктором."
    victor "Новичок? Я Виктор. Если нужен совет — обращайся."
    "Ты замечаешь, как Елена машет тебе издалека. Рядом Анна и Мария — каждая занята своим."
    "На этой неделе ты неплохо сблизился с некоторыми. Что дальше?"
    jump week_one_end

# ═══════════════════════════════════════════════════════════════
# КОНЕЦ НЕДЕЛИ 1
# ═══════════════════════════════════════════════════════════════

label week_one_end:
    $ week = 2
    $ day = 1
    scene bg school
    "Первая неделя в Академии подошла к концу."

    "Ты познакомился с интересными людьми, прошёл уроки комплиментов и языка тела, даже «свидание» и фестиваль."

    "Впереди вторая неделя — говорят, занятия станут глубже. Кого бы ты хотел видеть рядом?"

    menu:
        "Елена — с ней никогда не скучно":
            $ elena_affection += 2
            jump week_two_intro_elena
        "Анна — хочу понять её лучше":
            $ anna_affection += 2
            jump week_two_intro_anna
        "Мария — хочу поддержать её":
            $ maria_affection += 2
            jump week_two_intro_maria

label week_two_intro_elena:
    "Ты думаешь о Елене. Её энергия, улыбка, лёгкость в общении..."
    jump week_two_day1

label week_two_intro_anna:
    "Ты думаешь об Анне. Её сдержанность скрывает что-то интересное..."
    jump week_two_day1

label week_two_intro_maria:
    "Ты думаешь о Марии. Её робость и искренность трогают..."
    jump week_two_day1

# ═══════════════════════════════════════════════════════════════
# НЕДЕЛЯ 2 — УГЛУБЛЁННЫЕ ЗАНЯТИЯ
# ═══════════════════════════════════════════════════════════════

label week_two_day1:
    scene bg classroom
    "Вторая неделя. Занятие «Конфликты и примирение»."

    headmaster "Сегодня разберём, как мириться после ссоры. Работа в парах."

    "Твоя напарница зависит от того, с кем ты чаще общался."

    if elena_affection >= anna_affection and elena_affection >= maria_affection:
        show elena happy
        elena "Представь, мы поссорились. Я обиделась, что ты забыл о встрече. Что скажешь?"
        menu:
            "«Извини, ты была права. Я ценю твоё время.»":
                $ elena_affection += 2
                elena "Искренне. Принято!"
            "«Давай начнём с начала. Пообедаем вместе — мой счёт.»":
                $ elena_affection += 2
                elena "Действия важнее слов. Умно!"
            "«Я был не прав. Покажи, как загладить вину.»":
                $ elena_affection += 1
                elena "Хорошо, но надо бы самому придумать!"
        jump week_two_evening
    elif anna_affection >= elena_affection and anna_affection >= maria_affection:
        show anna neutral
        anna "Ссора. Я сказала жёстко, ты ушёл. Как восстанавливаем контакт?"
        menu:
            "«Давай обсудим, что пошло не так. Без обид.»":
                $ anna_affection += 2
                anna "Рационально. Уважаю."
            "«Твои слова задели. Но я хочу понять тебя.»":
                $ anna_affection += 2
                anna "Честно. Редкость."
            "«Забудем. Начнём с чистого листа.»":
                $ anna_affection += 0
                anna "Уход от проблемы. Не лучший вариант."
        jump week_two_evening
    else:
        show maria shy
        maria "Я... надулась. Ты опоздал на свидание. Как извинишься?"
        menu:
            "«Мне жаль. Ты важнее любых дел.»":
                $ maria_affection += 2
                maria "Правда? Спасибо... Мне это нужно было услышать."
            "«Принёс цветы и книгу, которую ты хотела.»":
                $ maria_affection += 3
                maria "Ты помнишь! Я... очень тронута."
            "«Извини. Больше не повторюсь.»":
                $ maria_affection += 1
                maria "Коротко. Но... ладно."
        jump week_two_evening

label week_two_evening:
    scene bg garden
    "После занятий — вечерняя практика «Секретное признание»."

    "Нужно написать короткое признание и отдать тому, кому оно адресовано. Анонимно или нет — твой выбор."

    menu:
        "Написать Елене: «Твоя улыбка делает мой день лучше»":
            $ elena_affection += 2
            jump confession_elena
        "Написать Анне: «Мне нравится, как ты мыслишь»":
            $ anna_affection += 2
            jump confession_anna
        "Написать Марии: «Рядом с тобой я чувствую себя спокойно»":
            $ maria_affection += 2
            jump confession_maria
        "Не писать — пока рано":
            jump week_two_end

label confession_elena:
    elena "О, кто-то оставил записку! «Твоя улыбка делает мой день лучше»... Мило!"
    elena "Не знаю кто, но если это ты — спасибо. Мне приятно."
    jump week_two_end

label confession_anna:
    anna "Записка. «Мне нравится, как ты мыслишь.»"
    anna "Кто-то наблюдает. Интересно."
    jump week_two_end

label confession_maria:
    maria "Мне подложили записочку... «Рядом с тобой я чувствую себя спокойно.»"
    maria "Я... не знаю, кто это. Но спасибо. Очень."
    jump week_two_end

label week_two_end:
    scene bg school
    "Вторая неделя пролетела. Ты научился мириться, писать признания, чувствовать людей."

    "Скоро итоговый экзамен — «Реальное свидание». Нужно пригласить кого-то из академии на настоящее свидание в городе."

    menu:
        "Пригласить Елену":
            $ elena_affection += 3
            jump final_date_elena
        "Пригласить Анну":
            $ anna_affection += 3
            jump final_date_anna
        "Пригласить Марию":
            $ maria_affection += 3
            jump final_date_maria

# ═══════════════════════════════════════════════════════════════
# ФИНАЛ — ИТОГОВОЕ СВИДАНИЕ
# ═══════════════════════════════════════════════════════════════

label final_date_elena:
    scene bg garden
    show elena happy
    elena "[player_name]! Ты пригласил меня на свидание. Куда идём?"
    "Вы выбираете уютное кафе в городе. Елена болтает без умолку, ты слушаешь."
    elena "Знаешь, за эти недели ты стал для меня особенным. Не только как друг по учёбе."
    mc "Для меня тоже."
    elena "Тогда... давай после выпуска не теряться? Я бы хотела видеть тебя чаще."
    "Ты берёшь её руку. Улыбка Елены говорит сама за себя."
    jump ending

label final_date_anna:
    scene bg garden
    show anna neutral
    anna "Свидание. Ты выбрал меня."
    "Вы идёте в музей — Анна предложила сама. Тихо, интеллектуально."
    anna "Я не часто позволяю себе быть уязвимой. Но с тобой... проще."
    mc "Я ценю твоё доверие."
    anna "Тогда продолжай его заслуживать. Я бы не против видеть тебя и после академии."
    jump ending

label final_date_maria:
    scene bg garden
    show maria shy
    maria "[player_name]... Ты пригласил меня. Я так волновалась."
    "Вы идёте в книжный магазин с кафе. Мария показывает любимые романы."
    maria "Раньше я мечтала о ком-то, кто замечает такие мелочи. И ты... замечаешь."
    mc "Ты заслуживаешь того, чтобы тебя замечали."
    maria "Спасибо. Может... мы ещё сходим куда-нибудь? Вместе?"
    jump ending

label ending:
    $ persistent.beaten = True
    scene bg school
    "Академия Отношений. Итоговый балл: успешно."

    "Ты прошёл путь от новичка до того, кто умеет слушать, говорить и чувствовать."

    if elena_affection >= anna_affection and elena_affection >= maria_affection:
        "Особую связь ты нашёл с Еленой. Яркой, весёлой, непредсказуемой."
    elif anna_affection >= elena_affection and anna_affection >= maria_affection:
        "Особую связь ты нашёл с Анной. Умной, сдержанной, глубокой."
    else:
        "Особую связь ты нашёл с Марией. Тёплой, искренней, робкой, но сильной."

    "— Конец —"

    call screen boosty_prompt

    return
