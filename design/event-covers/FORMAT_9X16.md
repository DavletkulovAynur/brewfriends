# Единый формат обложек: 9:16

## Обязательный стандарт для новых афиш

1. Создавать композицию только в вертикальном формате **9:16**. Целевой запрос к генератору — **1152 × 2048 px**. Ширина всегда указана первой, высота второй.
2. Использовать PNG с непрозрачным фоном. Иллюстрация или её естественный фон продолжаются до всех краёв. Не добавлять пустые полосы, размытые подложки и нарисованные скруглённые рамки; не растягивать фигуры и буквы.
3. Название и логотип держать внутри безопасного поля примерно 5% от краёв; проверять читаемость в маленькой карточке.
4. Проверять **фактические** ширину и высоту после генерации. Сам запрос нужных пикселей не гарантирует, что генератор их вернул. Допускается только округление: `abs((width / height) / (9 / 16) - 1) <= 0.001`, то есть отклонение пропорций до 0,1%. При большем отклонении адаптировать композицию до подключения.
5. В интерфейсе использовать `aspect-[9/16]` и `object-cover`, чтобы карточка была заполнена целиком. Не использовать `object-contain` для карточек афиш.
6. В `public/events/covers/` оставлять одну текущую обложку на событие. Присваивать новой версии новый URL для обновления кэша, менять ссылку в данных и базе, затем удалять старую неиспользуемую копию.
7. В `design/event-covers/` сохранять три утверждённых стилевых исходника, их описания и промпты. Эти исходники нужны для рисунка и типографики; их старые соотношения сторон не задают формат будущих афиш. Отброшенные концепты удалять.

Размеры PNG можно проверить без изменения файлов:

```sh
sips -g pixelWidth -g pixelHeight public/events/covers/*-9x16.png
```

Для точного экспорта 1080 × 1920 потребуется отдельно проверить эти конкретные пиксельные размеры: допустимое округление пропорций в карточке не означает точного размера экспортного файла.

## Подключённые адаптации

Адаптация трёх выбранных афиш от 25 декабря 2026 года по просьбе пользователя. Создано встроенным `image_gen.imagegen`; исходные одобренные изображения сохранены в этой папке как стилевые референсы.

Каждая афиша адаптирована к вертикальному кадру 9:16: фон и композиция продолжены по высоте. Исходные PNG имели разные пропорции, поэтому прежний `object-contain` оставлял пустые поля внутри карточки.

Генератор вернул все три PNG одинакового размера **941 × 1672** (округлённый пиксельный размер около 9:16, а не запрошенные 1152 × 2048). В интерфейсе установлен строгий кадр `aspect-[9/16]` и `object-cover`: разница округления убирается субпиксельным кадрированием, без растягивания рисунка и пустых полос. Экспорт строго 1080 × 1920 этим файлам не приписывается.

На афише «Мама варит кофе» оставлены название и знак заведения; удалены прежняя поясняющая строка и метка «КОНЦЕПТ» согласно общим правилам.

| Площадка | Активная обложка | Исходный стилевой референс |
| --- | --- | --- |
| Мама варит кофе | [PNG 9:16](../../public/events/covers/mama-varit-coffee-ceramics-9x16.png) | [v2](./mama-varit-coffee-v2.png) |
| Кшиштоф | [PNG 9:16](../../public/events/covers/kshishtof-book-club-9x16.png) | [v7](./kshishtof-book-club-v7.png) |
| Люди | [PNG 9:16](../../public/events/covers/ludi-long-table-9x16.png) | [v2](./lyudi-long-table-v2.png) |

Новые URL сохранены в [данных событий](../../scripts/data/ufa-events.json) и таблице `events`; они также обходят кэш старых вариантов. Даты, описания и адреса при обновлении обложек не меняются.

## Промпты адаптации

### mvc

```text
Use case: precise-object-edit. Adapt the supplied approved poster to a TRUE EXACT 9:16 portrait canvas, 1152 pixels wide by 2048 pixels high. This is a production aspect-ratio correction, not a new design. The supplied image is the edit target. Preserve its vivid ultramarine blue and cream screen-print character, expressive Cyrillic main headline "ЛЕПИМ ЗНАКОМСТВА", the same three specific line-drawn people making the same giant coffee cup on a pottery wheel, the red café mark and cream "МАМА ВАРИТ КОФЕ" brand lettering. Preserve the recognizable drawing and typography rather than inventing new people or a different scene. Fit the full headline and figures within the narrower 9:16 frame with safe small margins; expand the cobalt artwork vertically and slightly redistribute existing elements to use the taller canvas naturally. Do not crop the headline, cup handle, people or logo and do not stretch their proportions. Extend artwork organically to the very top and bottom, with the original blue field right to every edge. No white or blank letterboxing, no frame or rounded corners, no blur-fill padding, no collage. Follow the project lettering rule: the only visible text should be the main event title and the existing authentic brand lettering/mark; remove the small subtitle "Керамика · кофе · новые люди" and tiny "КОНЦЕПТ". Do not add any text, dates, locations or other objects. Output must be a single full-bleed tall image with WIDTH:HEIGHT = 9:16, exactly 1152×2048. Keep the approved illustration's character intact.
```

### kshishtof

```text
Use case: precise-object-edit / outpainting. Adapt the supplied approved illustration to a TRUE EXACT 9:16 portrait canvas, 1152 pixels wide by 2048 pixels high. This is ONLY a taller-format production adaptation, not a style redesign. Preserve the supplied image's distinctive simple ordinary people, tiny schematic faces and practical bodies, thin dark contours, flat muted burgundy / dusty salmon / gray teal / beige colors, distant overhead view and plain architectural linework. Preserve the two stacked scenes: upper book-club discussion with the same seated people and books, lower the same solitary person looking at a phone. Preserve the large cream upright serif masthead "КШИШТОФ" and the narrow cream divider. Retain all characters, faces, gestures and key room objects, not generic smooth replacements. Expand/reflow the interiors vertically to fit 9:16: extend connected walls and floors naturally inside BOTH scenes, giving each scene approximately half the taller canvas. Fit the whole masthead safely across the narrower canvas. The top scene's table and group stay coherent and the bottom person's small figure stays legible, with empty floor conveying solitude. Uniformly scale existing figures when necessary, NEVER stretch bodies or crop off text or important people. Do not simply insert blank bands or a separate empty header/footer. The illustrated rooms must continue seamlessly to all edges of the new canvas. Keep the existing burgundy side strip and drawn room colors; no white margins, rounded-card frame, blur fill, vignette or gradient. Only visible text "КШИШТОФ". No added title, dates, prices or labels. Output a single full-bleed 9:16 image, exactly 1152×2048 pixels. Preserve the approved artwork's economical flat human drawing.
```

### ludi

```text
Use case: precise-object-edit / outpainting. Adapt the supplied approved "the ludi" coworking illustration to a TRUE EXACT 9:16 portrait canvas, 1152 pixels wide by 2048 pixels high. The supplied image is the edit target: preserve its vintage inked editorial drawing, ordinary varied small profile faces, firm dark outlines, sparse hatching, aqua / sea-blue / sandy cream / orange / lavender palette and matte print character. Preserve the orange high-contrast serif masthead with small lowercase "the" above large lowercase "ludi", the very long shared cream table with the same coworkers working and discussing projects along both sides, their varied distinctive clothes, notebooks, small laptops, sketches, mugs and plain chairs. Retain these specific characters and gestures; do not turn them into polished generic stock people. Recompose only as required for the taller 9:16 canvas: elongate the table and spatial rhythm vertically, gently distribute the existing working groups along it, and extend the connected flat aqua background and blue floor. The long table continues toward the bottom edge as in the original. Keep all important people and the whole masthead inside the narrower frame with safe margins. No horizontal cropping, no stretched figures or stretched lettering, no extra people, no added decorative content. Make the illustration itself occupy the complete 9:16 canvas from top to bottom and edge to edge, not a shorter image sitting within colored padding. No blank header/footer bands, white borders, rounded corners, blur-fill extension or realistic rendering. Only visible text "the ludi"; no dates, prices, captions or other words. Output a single full-bleed image, exactly 1152 pixels wide by 2048 high (9:16). Preserve the source's linework and color relationships.
```

