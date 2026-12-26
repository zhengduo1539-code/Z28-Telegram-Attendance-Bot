# StoryVerse Design System

## Purpose

This is the shared visual contract for the StoryVerse product. It follows the existing dark editorial homepage: near-black canvas, layered charcoal surfaces, restrained borders, white primary actions, muted supporting text, and literary display typography.

## Foundation file

- `artifacts/api-server/src/storyverse/design-system.css` owns semantic visual tokens.
- `storyverse.ts` injects the token stylesheet into the StoryVerse document head.
- `build.mjs` loads the CSS file as text, keeping it scoped to the StoryVerse page.
- `scripts/check-storyverse.mjs` verifies the loader, injection point, design tokens, and reader palette contracts.

## Token rules

Use `--sv-color-*` for semantic color, `--sv-font-*` for typefaces, `--sv-space-*` for spacing, `--sv-radius-*` for shape, and `--sv-motion-*` for motion duration. Avoid introducing new hard-coded values when a semantic token already exists.

## Reader separation

Reading comfort is not forced to match the dark application shell. The default reader palette remains paper-light, with optional `data-reader-theme="sepia"` and `data-reader-theme="dark"` token sets. The Reader UI can adopt these palettes in its own implementation step without restyling the rest of the platform.

## Change isolation

The foundation step deliberately does not replace the legacy page styles or globally recolor existing screens. Each subsequent page migration must:
1. Use shared semantic tokens.
2. Preserve current API routes and user data behavior.
3. Keep keyboard focus visible and respect reduced-motion preferences.
4. Add regression assertions for the page being changed.
5. Pass CI before merge and Production deployment.

## Visual direction

- Shell: `#050505` canvas, `#0d0d0d` surface, `#151515` raised surface.
- Text: `#f5f5f5` primary, `#929292` muted.
- Accent: light monochrome action with dark foreground.
- UI type: DM Sans.
- Editorial headings and reading text: Playfair Display.
- Motion: short, deliberate easing; disabled through reduced-motion preferences.

## Shared application shell

The shared navigation slice applies the dark editorial header, dropdown and mega-menu surfaces, compact hover/focus search, account actions, responsive mobile menu, and footer to every non-standalone-auth StoryVerse view. The dedicated sign-in and create-account pages remain outside this shell. Mobile navigation uses click/tap, synchronizes `aria-expanded`, closes after destination selection, and supports Escape.

## Story Detail page

Story Detail uses the shared dark editorial shell and a dedicated responsive page slice. Its visual contract includes a framed 2:3 cover, literary title/byline/summary hierarchy, restrained story statistics, monochrome reading and library actions, and an ordered chapter list with keyboard-visible focus. The existing story/chapter API calls and all existing data-action names remain the integration contract. The empty-chapter state is explicit and the Start Reading control is disabled until a chapter exists.

## Reading Experience

The Reader uses an independent paper surface inside the shared dark StoryVerse shell. Readers can choose Paper, Sepia, or Night themes, adjust text size within validated bounds, and select a line-spacing preset. These presentation preferences are stored locally under a dedicated versioned key; account reading progress remains in the existing StoryVerse API and is not mixed with local preferences. Chapter navigation uses published chapters, bookmarks use the existing bookmark endpoints, comments continue to use the chapter comments endpoint, and scroll position continues to save and restore as a chapter percentage.


## My Library

My Library is the signed-in reader's private reading workspace. It combines five sections — Overview, Saved Stories, Reading Lists, Bookmarks, and Reading History — using the existing /me/library, /me/reading-progress, /me/bookmarks, and /me/reading-lists endpoints. Saved-story search filters the already-loaded shelf locally. Existing create/delete list, remove-list-story, remove-bookmark, and reading-progress actions remain API-backed. Continue Reading carries the account-saved chapter and scroll percentage into Reader. The Library introduces no schema or new API requirements.


## Author Studio

Author Studio gives each signed-in writer one workspace for catalog management, story metadata, chapter drafting/publishing, and lifetime performance. The catalog filters All, Draft, and Published stories and searches the already-loaded list locally. Story creation, story metadata updates, chapter create/edit/publish, story publish, and analytics continue to use the existing StoryVerse endpoints and validation rules. Analytics are lifetime totals, not daily time series. No database schema or new API is introduced.


## Creator Engagement Dashboard

Author Studio includes a creator-only engagement snapshot sourced from the existing StoryVerse comments, chapters, and stories collections. The authenticated `/me/engagement` endpoint scopes every query to stories owned by the current account and returns per-story root-comment, reply, and active-thread counts plus the 20 most recent discussion entries. Recent entries omit account IDs and open directly in the relevant published chapter reader. No new collection, schema migration, or public analytics endpoint is introduced.


## Publishing lifecycle controls

Author Studio supports moving a published story or chapter back to drafts without deleting its content. Both lifecycle endpoints require the authenticated author to own the target. Unpublishing a chapter recalculates the story's published chapter count and automatically returns the story to draft when no published chapters remain. Author Studio asks for confirmation before either action. Existing publish endpoints and reader visibility rules remain unchanged; no scheduler or new collection is introduced.


## Editorial workspace auto-save and revisions

Editing an existing chapter automatically saves title and body changes after a short idle debounce, with an accessible Saved/Saving/Unsaved/Error status. Ctrl/Cmd+S saves immediately. Before each changed edit, the server stores the previous snapshot in the isolated `storyverse_chapter_revisions` collection. Revision snapshots are author-scoped and bounded to the latest 20 per chapter. A restore operation snapshots the current chapter first, making restoration reversible. New chapter creation remains an explicit draft-save action.


The active chapter editor includes a private in-studio preview that renders the current unsaved draft without publishing it, a live pre-publish checklist for title and content readiness, and an author-only revision history panel. Restoring a revision requires confirmation and preserves the version being replaced as a new snapshot. The preview is local to the authenticated author workspace and does not create a public reader route.


## Phase 17 — discovery freshness and resilient reading progress

The public story collection supports three server-backed sort modes: latest publication, recently updated (persisted `updatedAt` with publication-time tie-break), and community popularity (likes and views). Search and genre filters continue to compose with each sort mode. The reader continues to debounce scroll-position saves and flushes pending progress when the document becomes hidden, while retaining the page-exit beacon fallback. No new collections or schema migrations are required.


## Phase 18 — reader keyboard navigation

The reader now supports keyboard navigation between adjacent published chapters with the left/right arrow keys, toggles focus mode with `F`, and exits focus mode with `Escape`. Shortcuts are ignored while the user is typing or interacting with controls, and navigation remains within the current story's published chapter list. A concise shortcut hint is displayed on larger screens and omitted on narrow screens to preserve the reading layout. No API, database, or Z28 Attendance Bot changes are required.


## Phase 19 — personalized reader home

The Discover home combines the existing account-scoped Continue Reading shelf with recommendations based on real reader activity. Recommendation signals are weighted toward recently read stories, then saved stories, then liked stories; up to three strongest genres inform discovery. Newly updated published stories from followed authors are prioritized ahead of genre matches, with community popularity used only to fill remaining slots. The API excludes stories already in the reader's saved, liked, or reading-progress history, returns at most twelve results, and labels the recommendation basis so the UI does not imply personalization when no reader signals exist. All lookups are scoped to the authenticated account and existing StoryVerse collections; no schema migration or Z28 Attendance Bot changes are introduced.


## Phase 20 — reading list management

Readers can rename an existing private reading list inline from My Library. Names are trimmed and bounded to 40 characters, must contain at least two characters, and are unique case-insensitively per account. The API requires an authenticated user, scopes both lookup and update to that owner, returns 404 for lists not owned by the requester, and returns 409 for duplicate names. Existing list contents and story-library saves are unchanged. The UI includes save/cancel states and retains the existing create, add, remove, and delete workflows.


## Phase 21 — mobile-first foundation

The shared application shell now exposes a fixed, thumb-reachable mobile primary navigation for Discover, Library, Author Studio, Notifications, and Profile. Signed-out readers see a direct Sign in destination instead of account-only tabs; authenticated readers see Notifications and Profile, with the unread count mirrored into the mobile badge. Mobile destination selection reuses the existing delegated view router, closes the overflow menu, and saves reading progress before leaving the Reader. The mobile layout opts into safe-area insets without restricting browser zoom, adds 48px navigation touch targets, visible focus treatment, reduced-motion support, and keeps standalone authentication pages isolated from the app navigation. No API, database, authentication, or Z28 Attendance Bot behavior changes are introduced.


## Phase 1 — stylesheet isolation and system stabilization

The large application stylesheet is stored in `artifacts/api-server/src/storyverse/app.css` rather than embedded in the HTML document. The semantic token and component foundation remains in `design-system.css`. The server injects the token stylesheet first and the application stylesheet second, preserving the existing cascade and rendering while separating document structure from presentation.

The build text loader and regression checks cover both stylesheet assets. This is an architecture-only change: it does not alter routes, API behavior, authentication, database collections, user content, or the Z28 Attendance Bot. It creates a clean boundary for the next visual redesign slices so they can be changed and tested without editing the HTML document's embedded CSS.


## Phase 2 — unified editorial interface

A final, dedicated `redesign.css` layer now owns the shared visual treatment for the authenticated application shell and its core reading/discovery surfaces. It consolidates the interface around a near-black editorial canvas, restrained charcoal surfaces, quiet borders, warm-white typography, monochrome actions, and literary display type. The homepage book artwork is retained but restyled as a restrained grayscale object rather than a purple promotional illustration. Reader paper remains independent from the application shell so reading themes stay comfortable.

The redesign layer is injected after the semantic foundation and application styles. It changes presentation only: all existing navigation, forms, reader actions, author tools, and API/data flows remain wired to their existing implementation. Mobile layouts, 48px touch navigation, visible keyboard focus, and reduced-motion behavior remain explicit regression requirements.


## Phase 3 — runtime error visibility and resilient requests

The shared StoryVerse API client now applies a 15-second request timeout, relays caller cancellation, requests JSON explicitly, tolerates non-JSON error responses, and translates network/timeout failures into actionable messages. A rate-limited client error boundary surfaces uncaught JavaScript errors and unhandled promise rejections without flooding readers with repeated toasts.

The API server's central error middleware now writes structured error logs containing the exception, HTTP method, path, and status code. Request bodies, credentials, and user-submitted content are deliberately excluded. This improves diagnosis of failures that previously returned generic 500 responses without a StoryVerse-specific server log. Existing route-level validation and generic client-facing 500 responses remain unchanged.


## Phase 4 — Bookara-inspired navy and gold dashboard

The interface now uses a midnight navy canvas, layered slate-blue surfaces, warm-white editorial typography, and restrained antique-gold accents. The homepage hero combines the existing layered open-book artwork with a subtle bookshelf-inspired background treatment. Navigation, genre controls, story cards, reading shelves, account settings, story detail panels, and author analytics share the same visual language.

Authentication retains the book-inspired split layout, but its illustration and accents now use the same navy-and-gold identity with a warm paper form surface for readability. Reader paper themes remain independent. This phase changes presentation and navigation labels only: existing API routes, form handlers, session behavior, StoryVerse collections, and Z28 Attendance Bot functionality remain untouched. Mobile breakpoints, reduced-motion handling, and visible keyboard focus remain explicit requirements.


## Phase 5 — public guest landing and member dashboard separation

The Discover entry now checks the authenticated session before rendering or requesting member dashboard content. Signed-out visitors receive a public StoryVerse introduction with direct Create account and Sign in actions, platform value propositions, and the shared book artwork. The Story Collection, genre filters, search, story cards, reading progress, and recommendations are not rendered or requested for guests.

The shell also hides member-only navigation menus, global story search, and mobile Library/Write tabs while signed out. After successful sign-in, the existing Discovery dashboard renders; after sign-out, the public landing returns. Existing authentication/session APIs, member dashboard features, Reader themes, StoryVerse collections, and Z28 Attendance Bot behavior are unchanged.


## Phase 6 — cinematic public landing refinement

The signed-out StoryVerse landing is now a dedicated cinematic library experience rather than a reduced version of the member dashboard. A midnight-navy architectural bookshelf treatment, warm antique-gold lighting, an enlarged open-book centerpiece, editorial serif headline, and clear Sign in/Create account actions form the primary composition. The lower trust strip, three value-proposition panels, and final account call-to-action continue the same premium visual language.

Guest navigation is intentionally limited to the StoryVerse brand and account actions; member navigation and the mobile dashboard bar remain hidden. The layout includes tablet/mobile compositions, keyboard focus styling, and reduced-motion behavior. This remains presentation-only: authenticated Discovery, account/session APIs, StoryVerse data, and Z28 Attendance Bot behavior are unchanged.
