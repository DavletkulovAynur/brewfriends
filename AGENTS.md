<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

When asked to run tests or verify changes, follow the shared workflow in [agents/test-runner.md](agents/test-runner.md).

## Event poster design

Event covers must be composed ONLY for portrait 9:16. Request 1152 × 2048 pixels when generating. Follow [the required dimensions and acceptance checks](design/event-covers/FORMAT_9X16.md), which are the source of truth for format. Check actual file metadata: never infer dimensions from the prompt. Pixel rounding up to 0.1% aspect-ratio error is allowed; other ratios must be adapted before integration. Keep titles and logos safely inside the frame.

All event cover cards use a strict 9:16 frame with object-cover. Do not use object-contain, blank bands, blurred padding or non-uniform stretching to fit poster cards. The three historical approved source PNGs are necessary style references, not dimension templates. Keep one current production image per event in public/events/covers; remove superseded app copies and discarded concepts once their references are updated. Retain the approved style references and their prompts.

Before creating or revising event posters, read [the approved poster style guide](design/event-covers/STYLE_GUIDE.md) and view the selected reference for the requested venue. The January event covers selected on 2026-12-25 are «Лепим знакомства» v2 for Мама варит кофе, [book club versus solitary phone use, v7](design/event-covers/kshishtof-book-club-v7.md) for Кшиштоф, and [the ludi long table, v2](design/event-covers/lyudi-long-table-v2.md) for Люди. Use the venue-specific style; a new reference supplied by the user takes precedence.

Poster artwork should contain only the event title and, optionally, an available authentic venue logo. Venue-specific mastheads requested by the user are «КШИШТОФ» for Кшиштоф and «the ludi» for Люди; retain those lettering approaches unless the user requests other text. Dates, times, locations, prices, subtitles, and concept labels belong outside the image.

For Кшиштоф, follow approved v7's thin dark outlines, muted flat colors, distant overhead view and small schematic ordinary people with restrained gestures. Use the actual saved PNG as a visual reference. Avoid idealized portrait faces, realistic shading, cinematic lighting and glossy rendering. Adapt the narrative to the new event while retaining this drawing language. Previous Кшиштоф variants were deleted at the user's request; v7 is the sole current reference.

If the user requests artwork without lettering, omit all text. Follow the user's requested scope of editing and preserve the source composition when only typography changes are requested.
