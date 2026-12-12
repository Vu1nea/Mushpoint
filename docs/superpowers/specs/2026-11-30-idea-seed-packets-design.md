# Ideas as seed packets

Date: 2026-11-30. Status: approved.

Visual reference (local, not committed), in
`.superpowers/brainstorm/3847-1796067635/content/`: `packet-category-v3.html` (card),
`add-flow-v5.html` (button motion, quick line).

## Intent

The ideas page is a classic table. Make each idea look like something waiting to be
used: a seed packet you can plant, which becomes a goal that already grows as a plant.
Adding an idea should take less effort than today's three stacked inputs.

## Scope

- Goals: card grid on `/ideas`, one-line capture, optional category per idea, empty
  state.
- Non-goals: browsing planted (promoted) ideas, a category filter, pinning or manual
  order, dashboard changes, `mushpoint-design` changes.
- Anti-goals: neon colors, childish art, label text crowding the packet edge, a row of
  outlined buttons competing with the drawings.

## Approaches

Look:

1. **Seed packets (chosen).** Ties ideas to the goal plants.
2. **Sticky note wall.** Familiar, but unrelated to the rest of the app.
3. **Unlit bulbs.** Reads as "waiting", but repeats monotonously.

Adding:

1. **One quick line (chosen).** Fastest; details come later.
2. **"New idea" button and drawer.** All fields at once, one extra click.
3. **Blank packet in the grid.** Playful, but loses meaning with many ideas or filters.

Build: new components inside the app, as with goal cards. Putting them in
`mushpoint-design` would need a second repo change for something only ideas use.

## Design

### Page, top to bottom

1. Header and error banners, as today.
2. Quick line: one title input ("Capture an idea…") and an outlined "Add" button in the
   style of the dashboard quick add. Enter submits. Empty titles do nothing.
3. Search and tag chips, as today.
4. Responsive card grid: one column on phones, more as width allows. It replaces
   `DataTable`. Newest first, as today.

### Card, top to bottom

1. Seed packet, centered.
2. Title.
3. Note, if any.
4. Category chip (as on goal cards), then tag pills, at most 3 and "+N". No category
   chip when the idea has no category.
5. "Plant it" button.

A three-dot menu (`RowMenu`, Edit and Delete) sits top right. Clicking elsewhere on the
card opens the edit drawer.

### Packet

Paper envelope: torn top edge, cream paper (`#f3e6c8`) in both themes, a thick colored
strip near the top, a small "SEEDS" label with clear space on both sides (about 10px in
a 96 by 116 viewBox, never touching the edges), a sprout in a round window, a dashed
line near the bottom. Leaf colors match the goal plant.

Strip color is the category's color. No category: a neutral tan (`#c9b48c`).

### "Plant it"

Quiet button: accent text (`text-accent-ink`), no outline, always visible. On hover the
background fades to a light accent tint and the button lifts 1px; on press it shrinks
slightly. About 0.22s, using the `--mp-ease-out` and `--mp-ease-bounce` tokens. It
opens the goal drawer prefilled with title, note (as description) and category. Saving
promotes the idea as today, and it leaves the page.

### Ideas have a category

- Migration `0007`: nullable `ideas.category_id` referencing `categories(id)`,
  `ON DELETE SET NULL`, with an index. Apply before deploying the server.
- `Idea` gains `categoryId`; `IdeaInput` accepts it. Both `types.ts` copies, the zod
  schema, OpenAPI and Postman follow.
- The server checks the category belongs to the user, as goals do; another user's
  category answers 404.
- The edit drawer gets the same Category select as the goal drawer.

### Empty states

| Case | Shows |
|---|---|
| No ideas | large packet, "No ideas yet.", "Capture one above." |
| Tag filter has none | large packet, "No ideas tagged “x” yet." |
| Search hides everything | large packet, "No ideas match.", "Clear search and filters" button |

### Motion

On card hover the card stays put; the packet tips once (about 0.65s) and a few seeds
spill beside it. Hover effects only with a hover pointer; no movement under
`prefers-reduced-motion`. Seeds stay hidden on touch devices.

### Accessibility

The grid is a list labelled "Ideas". Each title is a real, keyboard-reachable control;
the menu and "Plant it" are reachable and named for their idea. The packet is
`aria-hidden`; the category is also written in its chip, so color is not the only cue.

## Known limit

Categories offer only three theme colors, and an unset color means the primary accent,
so several categories can share a strip color. More colors are not part of this change.

## Builder's calls

- `SeedPacket.svelte`, `IdeaCard.svelte`, `IdeasEmptyState.svelte` in
  `app/src/lib/components/ideas/`.
- `categoryId` is optional in `IdeaInput`: absent means none on create and unchanged on
  update, so the dashboard quick add and an older client keep working.
- After a quick add, clear the search and tag filter so the new packet is visible.
- Server tests for category save, clear, delete and cross-user rejection; server-render
  tests for the card and each empty state; update the ideas cases in `web.e2e.ts` and
  `shell.e2e.ts`.

## Revision 2026-11-30: capture panel and search row

Replaces the one-line quick capture described above, after review.

- Capture is a "Plant a new idea" panel: title plus Add, with note, category and tags folded behind "Add details".
- Search is a narrow field in the shared input style, with an icon, at the right of the tag filter row, ruled off above the cards. On narrow screens it takes its own line.
- Not chosen: search in the page header (far from the tag filters); a "New idea" button opening a full form (slower capture).
- The whole page, header included, sits in one centered column at most 64rem wide. Not chosen: capping only the capture panel (right edges would not line up).
- Clicking a card does nothing. Edit and Delete are in the three-dot menu only, so the card has no hover border.
- Supersedes the panel and search row above: capture sits on a card with no border, and search sits under the dividing line, at the right, with the tag filters above the line.
