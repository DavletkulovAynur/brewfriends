# «Мама варит кофе»: иллюстративная афиша, v2

Это исходный референс рисунка и типографики. Для новых афиш использовать только [стандарт 9:16](./FORMAT_9X16.md); прежние размеры из исторического промпта не повторять.

Одобрено пользователем 25 декабря 2026 года как основное направление для будущих афиш. Правила применения: [STYLE_GUIDE.md](./STYLE_GUIDE.md).

![Концепт «Лепим знакомства»](./mama-varit-coffee-v2.png)

Вариант по двум пользовательским референсам: выразительная типографика, ограниченная палитра и оригинальная иллюстрация с визуальной метафорой.

Выбрано для январского события «Лепим знакомства» в проекте: [обложка приложения](../../public/events/covers/mama-varit-coffee-ceramics-9x16.png), [данные афиши](../../scripts/data/ufa-events.md). Дата и описание составлены по просьбе пользователя; подтверждённое расписание, цена и запись от заведения не заявлены.

Направление серии:
- Ультрамариновый фон и молочная графика, небольшой красный знак кофейни.
- Крупный заголовок с характерным рисунком букв.
- Главный сюжет — люди вместе лепят гигантскую кофейную чашку.
- Для следующих тем меняем сюжет и палитру, сохраняя узнаваемую подпись бренда и иерархию текста.
- Дата, время, стоимость и филиал остаются отдельными данными события.
- Перед подключением к приложению проверяем кадрирование и читаемость в маленькой карточке. Растровая генерация не является редактируемым шаблоном или шрифтовым файлом.

Создано встроенным `image_gen.imagegen`. Исходные афиши пользователя использованы как визуальные референсы; композиция и персонажи созданы заново.

## Промпт

```text
Use case: ads-marketing. Create ONE striking designer illustrated art poster for a proposed ceramics-and-coffee social gathering at МАМА ВАРИТ КОФЕ in the Budem app. Portrait tall poster, ideally 9:16. This is a conceptual artwork, not a dated event announcement. Reference roles: among the supplied conversation images, the two latest user-uploaded posters (red/cream Slow Sunday Coffee Club with the person in a cup, and blue/white coffee break with a group) are STYLE AND GRAPHIC ENERGY REFERENCES ONLY. The earlier red logo image is the brand MARK reference; preserve its shape if used. The earlier generated photographic clay poster is an earlier draft: do not inherit its photograph, restrained flyer layout, or paper-colored composition. Invent an ORIGINAL composition and original characters, do not reproduce the references' illustrations, layouts, English headlines, or signatures. Desired result: a bold independent cultural-event print, expressive typography, playful visual metaphor, art-school editorial illustration, memorable from across the room. Strong flat ultramarine/cobalt blue background (#1231E8), warm creamy white ink (#FFF9E9) for typography and drawing, with a SMALL vivid red brand-mark accent. Mostly a two-ink illustration, a hint of screen-print edge texture, clean confident contours, intentional unevenness, minimal hatching, no photographic elements, no gradients. Main title EXACT Russian text on two lines: 'ЛЕПИМ' / 'ЗНАКОМСТВА'. Very large, characterful mixed typography: chunky slightly slanted display sans on one line and unexpected expressive letter shapes on the other; optical rhythm, a subtly elastic baseline, beautifully readable Cyrillic. Avoid ordinary corporate typography. The title occupies the upper third, nearly edge to edge, with deliberate balanced margins. Main visual metaphor occupying the central and lower portions: an ENORMOUS handmade coffee cup being collectively shaped on a pottery wheel by THREE whimsical adult characters. They are original charming editorial line-drawn people with exaggerated mitten-like hands and lively expressions, dressed casually, not realistic portraits. One person smooths the huge cup's rim, one playfully works on its handle, and the third pauses with their own tiny coffee cup. Give the giant cup beautiful concentric clay ridges, make its round wheel echo a gathering table; the characters lean into the composition diagonally. Steam from the cup becomes two loose conversation-like curls. Integrate the people and cup into one smart, readable illustration with generous cobalt negative space. A large hand may overlap part of the typography without harming readability. Everything in warm-white fills/blue outlines, using blue cutouts intelligently. Small secondary line EXACT: 'Керамика · кофе · новые люди'. At the bottom put the compact wordmark 'МАМА ВАРИТ КОФЕ' with the small precise red logo from the brand reference as an accent. Tiny discreet word 'КОНЦЕПТ' at the extreme footer. No dates, times, prices, addresses, QR codes, registration buttons, watermarks or extra copy. No boxes, UI cards or decorative pills. Make this fresh, witty, human, visually punchy and collectible, suitable as the starting point for an original branded poster series.
```

