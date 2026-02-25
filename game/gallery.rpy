# -*- coding: utf-8 -*-
# Галерея — загружается из admin_gallery.json, изображения из admin_characters

default persistent.beaten = False

define GALLERY_ITEMS_PER_PAGE = 9
define GALLERY_COLS = 3
define GALLERY_ROWS = 3

init 999 python:
    import renpy.display.im as im
    from renpy.display.transform import Transform

    def gallery_thumb_unlocked(img_name, w, h):
        return Transform(img_name, fit="contain", xsize=w, ysize=h)

    def gallery_thumb_locked(img_name, w, h):
        return Transform(
            img_name,
            fit="contain",
            xsize=w,
            ysize=h,
            matrixcolor=im.matrix.brightness(-0.5),
        )

init 1000 python:
    import json
    g = Gallery()
    g.transition = dissolve
    g.locked_button = Solid("#3a3a5a")

    gallery_items = []
    if renpy.loadable("data/admin_gallery.json"):
        try:
            with renpy.open_file("data/admin_gallery.json", encoding="utf-8") as f:
                raw = json.load(f)
            for item in (raw if isinstance(raw, list) else []):
                bid = (item.get("id") or "").strip()
                img = (item.get("image") or "").strip()
                cond = (item.get("condition") or "persistent.beaten").strip()
                if bid and img:
                    g.button(bid)
                    g.condition(cond)
                    g.image(img)
                    gallery_items.append((bid, img))
        except Exception:
            pass

    if not gallery_items:
        for name, img in [("elena_happy", "elena happy"), ("elena_neutral", "elena neutral"), ("anna_neutral", "anna neutral"), ("anna_happy", "anna happy"), ("maria_shy", "maria shy"), ("maria_happy", "maria happy")]:
            g.button(name)
            g.condition("persistent.beaten")
            g.image(img)
            gallery_items.append((name, img))

    store.gallery_items = gallery_items

default gallery_page = 0
