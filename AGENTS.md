<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


---

## Project Architecture & Conventions

> **Read this before writing or editing any file in this project.** The project is new; this describes how we work. Update the folder tree as features are added.

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16.4.x (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (use classes directly) |
| Data | Node.js + JWT Backend via Next.js BFF Route Handlers (`BACKEND_API_URL` in `.env.local`, server-only) |

### Mobile First (ALWAYS)

- **Every page and component must be mobile compatible.** Design for mobile first, then scale up.
- Breakpoints: default = mobile, `sm:` 640px+, `md:` 768px+, `lg:` 1024px+.
- Use fluid widths (`w-full max-w-*`), responsive padding, and touch-friendly sizes (inputs/buttons at least `h-12`).
- Never use fixed pixel widths that overflow a ~360px screen. Test layouts at mobile width.

### Folder Structure

```
src/
├── proxy.ts                  ← Next.js 16 server-side auth & route guard proxy
├── app/                      ← ROUTING ONLY — thin pages & route handlers
│   ├── layout.tsx            ← Root layout + <HeaderWrapperView />
│   ├── page.tsx              ← redirects "/" → "/login" (or "/dashboard" via proxy.ts)
│   ├── login/page.tsx        ← <LoginView />
│   ├── signup/page.tsx       ← <SignupView />
│   ├── dashboard/page.tsx    ← <RouteGuardView><DashboardView /></RouteGuardView>
│   └── api/
│       ├── auth/signup/route.ts   ← BFF POST /api/auth/signup → backend /api/user/auth/signup
│       ├── auth/login/route.ts    ← BFF POST /api/auth/login → sets HttpOnly air_user_token
│       ├── auth/logout/route.ts   ← BFF POST /api/auth/logout → revokes token & clears cookies
│       ├── user/[...path]/route.ts← BFF proxy → backend /api/user/* with Bearer cookie token
│       └── radio-stream/route.ts  ← Thin same-origin HLS stream proxy route
│
├── lib/                      ← Server/shared utilities & segregated client API modules
│   ├── apiClient.ts          ← Client-only BFF fetch wrapper (auto-clears session on 401)
│   ├── radioStreamProxy.ts   ← Proxies & rewrites .m3u8/.ts streams to avoid CORS
│   ├── server/
│   │   ├── authCookies.ts    ← HttpOnly cookie helpers (air_user_token, air_user_role)
│   │   ├── backendClient.ts  ← Server-only fetch to BACKEND_API_URL
│   │   └── bffHandlers.ts    ← BFF signup, login, logout & /api/user/[...path] handlers
│   ├── auth/
│   │   ├── accessRules.ts    ← AccessRole ("User"), canAccessPath, getHomePathForRole
│   │   └── sessionStore.ts   ← sessionStorage SessionUser cache + GET /user/auth/me loader
│   └── services/             ← Segregated client API sections
│       ├── authApi.ts        ← Section 11: User Auth (signup, login, me, logout)
│       ├── cuesheetApi.ts    ← Section 12: User Cuesheet (GET /user/cuesheet/live)
│       └── reviewApi.ts      ← Section 13: User Reviews (POST /user/reviews)
│
├── components/               ← GENERIC reusable components used across features
│   ├── header/               ← Header (transparent?: boolean, black Akashvani branding)
│   ├── header-wrapper/       ← Pathname-aware HeaderWrapper (HIDDEN_ON / TRANSPARENT_ON)
│   ├── route-guard/          ← Client-side RouteGuard fallback
│   ├── app-bar/              ← Top App Bar (Model / Controller / View)
│   ├── channel-switcher/     ← Center station buttons: Pune Primary & Pune VBS
│   ├── profile-button/       ← Right-side profile icon button
│   ├── side-menu/            ← Slide-out profile & navigation side drawer
│   └── star-rating/          ← Reusable 5-star interactive rating component
│
├── constants/                ← App-wide constants
│   └── channelLinkConstant.ts ← HLS (.m3u8) live radio stream URLs (Pune Primary & VBS)
│
├── data/                     ← Static station metadata JSON files
│   └── programs.json         ← Station frequency & display metadata (Primary & VBS)
│
└── features/                 ← Feature modules (MVC, one folder per feature page)
    ├── auth/
    │   ├── components/       ← Components used ONLY inside auth
    │   │   ├── auth-text-field/      ← text / email / tel field
    │   │   ├── auth-password-field/  ← password field (show/hide)
    │   │   ├── auth-button/          ← submit / action button
    │   │   └── auth-card/            ← card wrapper (title, subtitle, footer)
    │   ├── login/            ← LoginModel / LoginController / LoginView
    │   └── signup/           ← SignupModel / SignupController / SignupView
    └── dashboard/            ← DashboardModel / DashboardController / DashboardView
        └── components/       ← Components used ONLY inside dashboard
            ├── station-banner/         ← Active station header & schedule sync card
            ├── live-radio-card/        ← HLS live radio stream player card (Play/Pause & volume)
            ├── remark-box/             ← Listener comment textarea (up to 1000 chars)
            ├── program-review-card/    ← Live program & 4-category announcer/program review card
            └── upcoming-programs-card/ ← Sliding-window nextPrograms schedule card
```

### Where do components go?

- Used by **one feature only** → `src/features/<feature>/components/<component-name>/`
- Used by **multiple features** (generic) → `src/components/<component-name>/`
- Pages in `src/app/` only **call** (import + render) the feature View. They never contain logic or feature components.

### MVC Rules (STRICTLY FOLLOW)

- **Model (`*Model.ts`)** — TypeScript interfaces/types only. No functions, no state, no React.
- **Controller (`*Controller.ts`)** — a custom hook (e.g. `useLogin`) holding all state, validation, API calls and navigation. Mark `"use client"` when using hooks. Pure helpers (validation, formatting) may be exported from it.
- **View (`*View.tsx`)** — renders UI only; calls the Controller hook. No business logic. Mark `"use client"` when using hooks. Private sub-components live at the bottom of the same file.
- **Component folders** follow the same pattern: `XModel.ts` (props), optional `XController.ts` (only if it needs state), `XView.tsx`.
- **Page (`app/<route>/page.tsx`)** — 3–20 lines, only layout wrapper + mounts the View. No state, no Controller/Model imports.

### Auth, Session & App Access Rules

- **Backend**: Node.js + JWT (`BACKEND_API_URL` in `.env.local`, server-only — never expose as `NEXT_PUBLIC_*`).
- **BFF Pattern (Next.js Route Handlers)**:
  - `POST /api/auth/login` (and `POST /api/auth/signup` when applicable) → calls backend auth endpoint; stores the JWT in an `HttpOnly` cookie (plus role cookie if role-based). **The JWT token is never sent to the browser.**
  - `POST /api/auth/logout` → revokes the JWT on the backend and clears the auth cookies.
  - Catch-all BFF proxy `/api/<scope>/[...path]` → proxies to backend `/api/<scope>/...` with `Authorization: Bearer <cookie token>`; a backend `401` clears the cookies.
  - Server logic lives in `src/lib/server/` (`backendClient.ts`, `bffHandlers.ts`); all `route.ts` files stay thin.
- **Client Calls**:
  - Controllers / session stores use `apiClient` from `src/lib/apiClient.ts` **only**. Never call `BACKEND_API_URL` directly from the browser.
  - On `401`, `apiClient` clears the client session and redirects to `/login` (no refresh token exists).
- **Access & Role Routing**:
  - Rules live in `src/lib/auth/accessRules.ts` (`canAccessPath`, `getHomePathForRole`, `toAccessRole` if roles apply).
  - `src/proxy.ts` (Next.js 16 replacement for `middleware.ts`) enforces route protection & role routing server-side; `RouteGuard` is the client-side fallback.
- **Session Management**:
  - `SessionUser` (`{ id, name, email, role }`) is cached in `sessionStorage`; if missing, it is reloaded from the backend `/me` endpoint via BFF. **No default/fake user.**
  - Reuse `getSessionSnapshot()` to identify the active logged-in user across features (e.g., review submissions).
  - Logout calls `logoutSession()`.

### Header Rules

- **`Header` (`Header.tsx` / MVC Header component)** — accepts `transparent?: boolean` prop:
  - `transparent = false` (default): white background, border, shadow.
  - `transparent = true`: no background/border/shadow, dark text (for light backgrounds).
  - The `Akashvani / आकाशवाणी / All India Radio` text is black in both modes.
- **`HeaderWrapper` (`HeaderWrapper.tsx` / MVC HeaderWrapper component)** — detects `pathname` and renders appropriately:
  - `HIDDEN_ON[]` — paths where header is not shown at all.
  - `TRANSPARENT_ON[]` — paths where header is absolutely positioned + transparent (overlays the page background, e.g., `/login`).
  - All other paths → normal white header in document flow.

### Conventions

- Import from **explicit files** (e.g. `@/features/auth/login/LoginView`), not folder barrels.
- Do NOT create `models/`, `logic/`, `ui/` subfolders inside features — use the flat `<page-name>/` folder with Model/Controller/View.
- New page → create `features/<feature>/<page>/` with the three MVC files, then add a thin `app/<route>/page.tsx`.
- Use Tailwind classes for styling; plain CSS only in `app/globals.css`.
- Use inline `style={{}}` only to force colors (e.g. white card immune to dark mode).
- Keep `<!-- BEGIN:nextjs-agent-rules -->` block above untouched.
- **Before finishing any change, run** `npx tsc --noEmit` and `npx eslint src`; both must report 0 errors.
