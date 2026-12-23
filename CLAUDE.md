# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SemShelf: a study-material sharing platform with a Spring Boot REST backend (`Backend/StudentSharingPortal`) and a React (Vite) frontend (`Frontend/student-portal`). Students upload documents (PDF/PPT) and rate materials, admins moderate uploads, and anyone can search, view and download approved ones without an account. AI summaries via Gemini work in the backend but are only announced on the site. The project was first called Student Sharing Portal; the folders, the Java package and the database keep that name, but nothing a visitor sees should.

## Commands

### Backend (`Backend/StudentSharingPortal`)

```bash
./mvnw spring-boot:run                        # run the API on :8080
./mvnw test                                    # run all tests
./mvnw test -Dtest=AiSummaryServiceTest         # run a single test class
./mvnw test -Dtest=AiSummaryServiceTest#methodName   # run a single test method
./mvnw package                                 # build the jar
```

On Windows use `mvnw.cmd` instead of `./mvnw`.

Two tests depend on the machine, so a failure there is not always a bug: `StudentSharingPortalApplicationTests` needs MySQL running, and `TextExtractionServiceTest#extractsTextFromImageViaOcr` needs the native Tesseract library.

Requires a local MySQL instance (`student_portal` DB, see `src/main/resources/application.properties` for credentials/URL). `spring.jpa.hibernate.ddl-auto=update` means new tables and columns are added from the entities automatically, but existing columns are not changed. MySQL stores enum fields as `ENUM` columns, so adding an enum value (e.g. to `StudyMaterial.Category`) also needs a manual `ALTER TABLE` on existing databases. `GEMINI_API_KEY` env var is required for AI summarization to actually call Gemini (falls back to empty key otherwise).

### Frontend (`Frontend/student-portal`)

```bash
npm run dev        # vite dev server
npm run build       # production build to dist/
npm run lint        # eslint
npm run preview     # preview production build
```

There are no frontend tests. `npm run lint` skips `.ts`/`.tsx` files and does not catch a component that is used but not imported, so also run the build and open the changed pages in a browser.

## Architecture

### Backend — layered Spring Boot app

Package root: `com.project.StudentSharingPortal`

- **Controller** → **Services** → **Repository** → **Entity**, with **DTO**s used for all controller-facing request/response shapes (entities are never returned directly).
- `Config/SecurityConfig.java` defines the auth rules: `/api/auth/**`, material listing/detail/preview/download are public; everything under `/api/admin/**` requires `ROLE_ADMIN`; all other endpoints require authentication. Auth is stateless JWT (`JWT/JwtFilter.java`, `JWT/JwtUtil.java`) — no sessions.
- **AI summarization pipeline** (`Services/AiSummaryService.java`): orchestrates `TextExtractionService` (Tess4J/OpenCV OCR for images, Apache Tika for everything else; there is no OCR fallback for scanned PDFs) → `GeminiSummaryService` (calls the Gemini model set in `gemini.model`, currently `gemini-flash-latest`) → caches the result on the `StudyMaterial` entity (`aiSummary`, `aiSummaryGeneratedAt`) so repeat requests are free unless `regenerate=true` is passed, in which case the caller must be the uploader or an admin.
- Only `APPROVED` materials can be summarized — moderation status gates this feature.
- A material that isn't `APPROVED` exists only for its uploader and admins. Everyone else, logged in or not, gets a 404 for its details, preview and download (`StudyMaterialService.findVisible`).
- **Notifications** (`Services/NotificationService.java`): `StudyMaterialService` calls it in the same transaction as an upload, a status change, a rating or a delete. While an upload waits, every admin but its uploader has a `SUBMITTED` one. Once it is decided these are gone, and it has at most one decision notification, for its current status. The score is read from the `DocumentRating`, and the rater must never be sent. Notifications point at materials and ratings, so delete them first.
- **Live notifications** (`Services/LiveNotifications.java`): open pages hold a line to `GET /api/notifications/live` (Server-Sent Events) that only says `changed`. The browser then loads its list. Everything that changes somebody's list calls `refresh(email)` in `NotificationService`, and the line hears of it after the commit. The lines are kept in memory, so the site must run on one server. When a line ends, the request passes the security filters again without a login, which is why `SecurityConfig` permits `DispatcherType.ASYNC`.
- Several admins may act on an upload at the same moment. Decide on it or delete it only after `StudyMaterialRepository.findAndLock`, in the same transaction.
- File uploads are stored on disk under `file.upload-dir` (`./uploads`), not in the DB; the DB stores metadata/paths.
- Tesseract OCR language data lives in `tessdata/` (`tesseract.datapath`) and is required at runtime for `TextExtractionService`'s image OCR.
- There is no global exception handler. Controllers catch expected errors and return `{"error": "..."}` with a fitting 4xx status. Use 401 only for a missing or invalid login, because the frontend logs the user out on any 401 outside `/api/auth/` (`api/axios.js`).

### Frontend — React 19 + Vite, client-side routed SPA

- Routing in `src/routes/router.js` (`src/App.jsx` only sets up the providers). `routes/pages.js` says where each page's code is, and the router loads it before it leaves the current page. The routes: public routes (`/` landing page, `/login`, `/register`, `/forbidden`, `/search`, `/materials/:id`), routes behind `ProtectedRoute` (`/dashboard`, `/upload`, `/profile`, `/notifications`), and `/admin` behind `AdminRoute`. Both guards live in `src/routes/`.
- `layouts/MainLayout.jsx` (sidebar, top bar, footer) is a layout route around the signed-in pages, `/search` and `/materials/:id`, so it stays mounted during navigation. Pages return only their own content; do not wrap them in it again.
- Visitors use `/search` and `/materials/:id` without an account. They get no sidebar, bell or bookmarks, and links to log in instead of what they can't do. On these two pages, never call a private endpoint for a visitor: the 401 would send them to `/login`. Their upload links use `UPLOAD_AS_VISITOR` (`utils/nextPage.js`), which leads to `/register` and then to `/upload`. Log out with `hooks/useLogout.js`, because a public page stays open otherwise.
- AI summaries are switched off on the site with `AI_SUMMARIES_READY` in `utils/site.js`. While it is `false`, every place that mentions them must say "Coming soon".
- `layouts/AuthLayout.jsx` is the split screen around `/login` and `/register`. It also decides where a signed-in user goes next: the page they first asked for, else `/admin` for admins and `/dashboard` for students. The login and register forms only call `login()`.
- The landing page is public and has its own menu (`components/landing/LandingHeader.jsx`). Its dashboard pictures are in `assets/landing/`; retake them, and the README pictures in `docs/screenshots/`, when those pages change.
- The landing page opens on a shelf with a binder for each semester (`landing/LibraryShelf.jsx`, `landing/SemesterBinders.jsx`, the `.shelf` and `.binder` rules in `index.css`). Everything on it is sized by the width of the shelf in `cqw`. It must look full even with an empty library, so check changes with 0, 1 and many files. `lightswind/dock.tsx` lifts the binders under the pointer, and `lightswind/interactive-grid-background.tsx` fills in the squares of the paper.
- "How it works" on the landing page follows one file through four steps. `lightswind/timeline-layout.tsx` decides which step is on, and `landing/FileJourney.jsx` draws it, sized in `em` and container units so it fits any box. Each step starts from where the one before ended.
- "What else it does" is six things on shelves that really work (`landing/Features.jsx`, `landing/ShelfThings.jsx`, the `.thing` rules in `index.css`), such as a lamp that switches the theme. They are sized in `em`, which the shelf sets. On touch screens a search key takes the place of Ctrl K. Only the theme is kept, nothing else that is tried there.
- `GET /api/materials` returns the oldest first, so sort by `uploadedAt` before showing "latest".
- Every page sets its browser tab title with `usePageTitle`. Tabs and filters live in the address, so Back and a reload keep them; `hooks/useScrollMemory.js` restores the scroll position and puts the keyboard focus back on the link that was opened.
- A link to a part of a page is `<Link to="/#questions" replace={false}>`. The router takes a plain `#questions` link for a Back and returns to an old position. Any link that may lead to the page it is on needs `replace={false}` too, or nothing happens.
- Ctrl K or ⌘ K opens the search menu (`hooks/useCommandMenu.js`, `layout/PortalCommandMenu.jsx`) on every page but `/login`, `/register` and `/forbidden`.
- Link to a material with `components/MaterialLink.jsx`, not `Link`. It passes on where the person came from (for the "Back to …" link) and, with `list`, the ids that `material/FileSteps.jsx` steps through.
- When a button removes itself from the page, use `focusAfterRemoval` (`utils/focus.js`) to move the keyboard focus on.
- `hooks/useNotifications.js` is the only place that loads or changes notifications. The bell in the top bar keeps them up to date through `hooks/useLiveNotifications.js`. Only the tab in front holds a line, because a browser allows six connections per server. The line opens again by itself, and the bell still looks every five minutes in case it can't.
- News in the bell also refreshes the lists of uploads (`utils/materialQueries.js`). Wrap several changes in `holdMaterials`, so the lists wait for the last one. An alert about a new upload leads to `/admin?open=<id>`, which opens its review.
- The logo is `components/Logo.jsx` (`Logo`, or `LogoMark` where the name doesn't fit). Its paths are in `components/logoPaths.js`, traced from the original picture. Don't redraw it or set the name in a font. Its symbol takes the colour `--logo`. `public/favicon.svg` and `docs/logo*.svg` hold copies of the same paths. The name as text is `SITE_NAME` in `utils/site.js`.
- The landing page, and `/search` and `/materials/:id` for visitors, end with `layout/ShelfFooter.jsx`. It has the links to everything, and the name of the site on the last shelf, where each of the eight letters opens a semester (`layout/ShelfLetters.jsx`). Pages with the sidebar have the slim `layout/Footer.jsx`. Both take the contact links from `layout/ContactLinks.jsx`.
- Global state via React Context: `context/AuthContext.jsx` (auth/JWT/user) and `context/ThemeContext.jsx` (theme), both wrapping the whole app.
- `api/axios.js` is the single HTTP client entry point to the backend.
- `pages/` holds route-level screens; `components/` holds shared UI (`MaterialCard`, `layout/Navbar`).
- Lightswind UI components live in `src/components/lightswind/` as `.tsx`; import them through the `@/` alias (`@/` = `src/`). Do not run Lightswind's `init`.
- Messages: call `toast.success` or `toast.error` from react-hot-toast. `lightswind/stacked-toasts.tsx` draws them, so do not add its `Toaster` again.
- A button that shows only an icon needs an `aria-label` and the `Tooltip` from `lightswind/tooltip.tsx`.
- `components/MaterialFace.jsx` draws the top of a material card (`MaterialCard`, the upload preview) and holds the shared grid and loading shape. The dark panels at the top of pages use the `.squared` class in `index.css`.
- Use the shared pieces before writing new ones: the class names in `components/ui/buttons.js` for every button and text link (change one with `cn()`, so the later class wins), `EmptyState` from `components/ui/StatePanel.jsx` for empty lists and failed requests, `components/Stars.jsx` for ratings, and the hooks `useMaterials`, `useMaterial`, `useDownload` and `useFileDrop`.
- Wisp, the mascot (`lightswind/wisp-mascot.tsx`), appears on the landing page, `/login`, `/register`, `/forbidden`, the upload panel, the AI summary and in every `EmptyState`. Show one at a time and give it a `mood`: `idle` when nothing is there, `sleepy` when nothing has happened yet, `happy` when the work is done, `thinking` while it is busy, `surprised` when something went wrong, `shy` at a password or a closed page. Screen readers skip it, so the words beside it must say the same thing.
- Wisp is a paid Lightswind component. Its licence allows it in this app's public repository, but not in a component library or a template. Never commit the Lightswind Pro key.
- UI rules: keep the brand indigo/violet, DM Sans and Space Grotesk, and both light and dark mode. Keep keyboard access and respect `prefers-reduced-motion`. Show real data only, never sample names or numbers.
- Motion: one easing curve everywhere. It is Tailwind's default, `var(--ease)` in CSS and `EASE` from `utils/motion.js` in framer-motion. Loop only what is live or loading.
- Page changes run as view transitions (`routes/router.js`, `utils/transitions.js`, the rules in `index.css`). Put `top-panel` on the indigo panel at the top of a new page, so it turns into the next one. A sheet flies when its `MaterialLink` has a `place` and the sheet takes its style from `useSheetStyle(id, place)` with the same place. A `view-transition-name` must be on the page only once, so give no `place` inside drawers and dialogs. The browser drops clicks on whatever is travelling, so `handOnClicks` passes them on.
- Tab panels go in `components/TabContent.jsx`, which slides them in from the side of their tab. In framer-motion use `GLIDE` for markers that slide and `ENTER` for things that appear, both from `utils/motion.js`.
- Colour: the indigo panels, the file sheets and the primary button are the only strong colours. Everything else is neutral: the tokens in `index.css`, and `slate`, which `tailwind.config.cjs` overrides with a near-grey ramp.
- Icons come from lucide-react at 16 or 18px. `index.css` sets their stroke outside `@layer`, because Tailwind drops a layered rule when it can't find the class name in the source.
- The focus ring is `--focus`, which is white inside `.squared`, `.ledge` and `.panel-dark`. Put one of these on every new indigo panel.
- Copy: sentence case, no exclamation marks, and no period after a label or a single sentence. Write "Log in", not "Sign in".
- `design.md` is an early plan and its endpoint list is out of date. Trust `Controller/*.java` for what the backend offers.
