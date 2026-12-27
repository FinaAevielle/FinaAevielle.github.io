# Aevielle: Starlight — Architecture

## Product direction
A personal website presented as an elegant sci-fi exploration interface. Visual density: balanced. The design uses midnight navy, deep-space blue, ice blue, electric cyan, silver, and soft white.

## Architecture principles
1. Progressive enhancement: retain existing HTML content, URLs, and feature scripts while introducing the Starlight visual layer.
2. Preserve feature boundaries: the Library's Supabase integration, reader, author workspace, guestbook, and librarian desk remain separate modules.
3. Static-first hosting: GitHub Pages serves HTML, CSS, JavaScript, images, and audio. No build step is required.
4. Responsive by default: navigation, grids, typography, and interactive targets adapt to mobile and desktop.
5. Accessible motion: keyboard focus remains visible and prefers-reduced-motion is respected.

## Site map
- `/` — Command Center / home
- `/#about` — Operator profile
- `/#skills` — Capabilities
- `/#projects` — Project database
- `/#beta-testing` — Game archive
- `/#music` — Starlight radio
- `/constellation/` — Star Map Atlas
- `/journal/` — Written Stars archive and private writing desk
- `/library/` — Library landing
- `/library/reader.html` — Reading room
- `/library/guestbook.html` — Guestbook
- `/library/author.html` — Author workspace
- `/library/librarian.html` — Librarian desk
- `/observatory/` — privacy-conscious visitor analytics and connection status

## Shared assets
- `assets/starlight.css` — global design tokens and visual overrides
- `assets/starlight.js` — local-time display and current-destination cues
- `/observatory/observatory.css` and `observatory.js` — dedicated analytics landing and honest unconnected state
- `assets/a-new-chapter.js` — responsive home navigation, ambient canvas, and user-controlled radio playback
- `page-motion.js` / `page-motion.css` — reduced-motion-aware page entrance and one-time scroll reveals
- `assets/star-map.css` / `assets/star-map.js` — Star Map layout and ambient canvas
- `assets/written-stars.css` / `assets/written-stars.js` — journal presentation and local letter draft
- Existing feature-specific CSS and JavaScript remain responsible for their own interactions.

## Rollout phases
1. Foundation: shared design tokens, typography, responsive surfaces, accessibility.
2. Main interface: command-center hierarchy, local-time display, archive telemetry, quick-launch modules, and global navigation.
3. Modules: Star Map atlas and Written Stars editorial archive.
4. Interactions: accessible responsive navigation, one-time scroll reveals, reduced-motion handling, and accessible user-controlled audio controls.
5. Observatory: introduce a privacy-first analytics landing; GoatCounter is the recommended provider, pending site-code setup. Do not expose API keys in client-side code or display fabricated metrics.
6. Measurement: add the real tracking endpoint only after the site code is supplied; verify events before displaying counts.
7. QA: check anchors, page routes, Supabase flows, responsive layouts, and GitHub Pages deployment.

## Preservation checklist
- Do not remove existing Library HTML, CSS, JS, Supabase configuration, or SQL schema.
- Do not change book IDs, database table names, auth providers, or storage keys as part of a visual-only migration.
- Preserve the nine beta-game entries and their banner images.
- Keep the Star Map header in normal document flow (not sticky).
- Keep the existing music file and user-controlled playback; never autoplay.
- Respect reduced-motion preferences and keep scroll-revealed content visible after its first reveal.
- Keep Written Stars drafts in the existing browser-local storage key; do not transmit private letters to a server.
