# NALARA — Architecture Audit & Refactoring Roadmap
*Generated: 2026-06-07 by Senior Software Architect review*

---

## 1. Repository Map

```
nalara/
├── app/                          # Next.js 15 App Router
│   ├── (public routes)
│   │   ├── page.tsx              # Landing page (1350 ln)
│   │   ├── about/page.tsx
│   │   ├── resources/page.tsx
│   │   └── auth/                 # Login + OAuth callback
│   ├── (protected routes)
│   │   ├── dashboard/page.tsx    # ⚠️ 1330 lines — too large
│   │   ├── practice/page.tsx     # ⚠️ 1121 lines — too large
│   │   ├── mastery/page.tsx      # 542 lines
│   │   ├── profile/page.tsx      # 508 lines
│   │   ├── learn/                # Module + lesson routes
│   │   ├── duel/                 # Arena + Battle room
│   │   ├── leaderboard/page.tsx  # 375 lines
│   │   ├── assistant/page.tsx    # 307 lines
│   │   ├── badges/page.tsx
│   │   ├── tryout/page.tsx       # 280 lines
│   │   └── daily-challenge/
│   ├── admin/                    # Admin panel (4 pages)
│   ├── api/
│   │   ├── leaderboard/route.ts  # 100 lines
│   │   └── score-duel/route.ts   # 249 lines
│   ├── layout.tsx                # Root layout (AppShell wrapper)
│   ├── manifest.ts
│   └── not-found.tsx
│
├── components/
│   ├── AppShell.tsx              # Active layout wrapper (sidebar + mobile nav)
│   ├── GlobalNav.tsx             # Active navigation component
│   ├── AuthProvider.tsx          # Auth context (⚠️ 112 ln of dev mock data)
│   ├── ErrorBoundary.tsx
│   ├── InstallBanner.tsx
│   ├── OfflineBanner.tsx
│   ├── MathRenderer.tsx
│   ├── Confetti.tsx
│   ├── BadgeUnlockModal.tsx      # 112 lines
│   ├── SessionRecapModal.tsx     # 121 lines
│   ├── StoreModal.tsx            # 254 lines
│   ├── StreakCombo.tsx
│   ├── StudentCard.tsx
│   ├── StudentCardModal.tsx
│   ├── DomainRadarChart.tsx
│   ├── FollowButton.tsx
│   ├── FollowListModal.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx         # ✖ DEAD — never imported
│   │   └── Navbar.tsx            # Public-only navbar (landing, about, resources)
│   ├── ui/
│   │   ├── Button.tsx            # Primitive
│   │   └── Card.tsx              # Primitive
│   ├── duel/
│   │   ├── BattleScreen.tsx      # 214 lines
│   │   ├── ChallengeTab.tsx      # 346 lines
│   │   ├── CountdownScreen.tsx   # 156 lines
│   │   ├── FindPeopleTab.tsx     # 203 lines
│   │   ├── LobbyScreen.tsx       # 233 lines
│   │   ├── OpponentProgressDots.tsx
│   │   ├── ResultScreen.tsx      # 325 lines
│   │   └── WaitingScreen.tsx     # 166 lines
│   ├── dashboard/
│   │   └── ActivityFeed.tsx
│   └── admin/
│       ├── AdminSidebar.tsx
│       ├── StatCard.tsx
│       └── UserDetailModal.tsx
│
├── hooks/
│   ├── use-admin.ts              # ⚠️ Hard-coded super-admin email
│   └── use-mobile.ts             # ✖ DEAD — never imported
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client
│   │   ├── server.ts             # Server Supabase client
│   │   └── admin.ts              # Service-role Supabase client
│   ├── types.ts                  # Types + transformers (should be split)
│   ├── utils.ts                  # cn() utility only
│   ├── adaptive.ts               # Proficiency scoring logic
│   ├── audio.ts                  # Web Audio API sound effects
│   ├── badges.ts                 # Badge registry + evaluator
│   ├── modules.ts                # UTBK module/lesson data (static)
│   ├── store.ts                  # ⚠️ Misleading name — contains CARD_THEMES data
│   ├── duel.ts                   # Duel service functions
│   ├── social.ts                 # Follow/search service functions
│   ├── feed.ts                   # Activity feed service functions
│   ├── challenges.ts             # Challenge service functions
│   ├── translations.ts           # i18n strings (should be with context)
│   ├── LanguageContext.tsx       # ⚠️ React context in lib/ — misplaced
│   └── useInstallPrompt.ts       # ⚠️ Hook in lib/ — misplaced
│
├── middleware.ts                 # Auth guard + admin gate
├── next.config.ts                # PWA config + image domains
├── package.json
└── tsconfig.json
```

---

## 2. Architecture Analysis — Issues Found

### 2.1 Dead Code
| File | Size | Issue |
|------|------|-------|
| `components/layout/AppLayout.tsx` | 141 ln | Never imported anywhere. Superseded by `AppShell.tsx`. |
| `hooks/use-mobile.ts` | 22 ln | Never imported anywhere. |

### 2.2 Duplicated Logic

#### A. Drag-scroll hook (most impactful)
Identical `isDragging`, `startX`, `scrollLeftValue`, `didDrag`, `checkScroll`, `onMouseDown`, `onMouseMove`, `onMouseUp` pattern is copy-pasted verbatim inside **two** functions in `app/dashboard/page.tsx` — `VideoSection` (ln 61–101) and `QuickActionsSection` (ln 256–302). This should be a single `useDraggableScroll` hook in `hooks/`.

#### B. `IS_DEV` constant
Re-declared inline in **5 files**:
- `components/AuthProvider.tsx:55`
- `app/admin/page.tsx:54`
- `app/admin/analytics/page.tsx:52`
- `app/admin/users/page.tsx:56`
- `app/admin/questions/page.tsx:88`

Should live in one place: `lib/env.ts`.

#### C. `MODULES_LIST` (8 domain names)
Defined as a separate hard-coded array in:
- `app/dashboard/page.tsx:390–399`
- `app/mastery/page.tsx:59–68`

Should be derived from `MODULES_DATA` in `lib/modules.ts`:
```ts
export const DOMAIN_KEYS = MODULES.map(m => m.domainKey);
```

#### D. `LEVELS` constant (Scholar levels 1–10)
Defined identically in:
- `app/dashboard/page.tsx:39–50`
- `app/mastery/page.tsx:36–47`

Should live in `lib/data/levels.ts`.

#### E. `logActivityAdmin` vs `logActivity`
`app/api/score-duel/route.ts` (ln 4–17) defines its own private `logActivityAdmin` that does the exact same thing as `lib/feed.ts:logActivity` but with an admin Supabase client. Deduplication requires creating a shared `logActivity(supabase, ...)` function that accepts a client argument.

### 2.3 Unnecessary Complexity

#### A. The `LegacyMetadata` bridging layer
`lib/types.ts` exports three artefacts from a previous Clerk migration:
- `LegacyMetadata` interface (camelCase mirror of `UserProfile`)
- `profileToLegacyMetadata()` transformer
- `legacyMetadataToDbPatch()` reverse transformer

The entire codebase uses `metadata` (the camel-case form) from `useAuth()`. This is technical debt: the intermediate layer adds ~55 lines of boilerplate and forces developers to reason about two representations of the same data. **Long-term**: migrate all consumer components to use `profile` (snake_case) directly. **Short-term**: keep but extract to `lib/transformers.ts`.

#### B. Dev mock data in production AuthProvider
`AuthProvider.tsx` contains 55 lines of mock profile data (`MOCK_USER`, `DEFAULT_MOCK_PROFILE`) and scattered `IS_DEV` branches that muddy the production auth flow. Should be extracted to a `lib/dev/mockData.ts` file.

#### C. `lib/store.ts` is not a store
It exports `CARD_THEMES` and `DIAMOND_PACKS` — static configuration data, not state management. The name causes confusion.

### 2.4 Poor Folder Placement
| Current path | Problem | Should be |
|---|---|---|
| `lib/LanguageContext.tsx` | React context in lib/ | `lib/i18n/LanguageContext.tsx` |
| `lib/translations.ts` | Separated from its context | `lib/i18n/translations.ts` |
| `lib/useInstallPrompt.ts` | Hook in lib/ | `hooks/use-install-prompt.ts` |
| `lib/store.ts` | Misleadingly named | `lib/data/themes.ts` |

### 2.5 Large Files That Should Be Split
| File | Lines | What to extract |
|------|-------|-----------------|
| `app/dashboard/page.tsx` | 1330 | `VideoSection` → `components/dashboard/VideoSection.tsx`; `QuickActionsSection` → `components/dashboard/QuickActionsSection.tsx`; Scholar's Path map → `components/dashboard/ScholarPath.tsx` |
| `app/practice/page.tsx` | 1121 | Question card, timer, and result overlay components |

### 2.6 Inconsistent Naming
- `AppShell.tsx` (active) vs `AppLayout.tsx` (dead, different design)
- `GlobalNav.tsx` (sidebar + mobile nav) vs `components/layout/Navbar.tsx` (public top navbar) — two different things that sound similar
- `lib/store.ts` (not a store)

### 2.7 Missing Abstractions
- No `useDraggableScroll` hook
- No single source for `IS_DEV`
- No `lib/data/levels.ts` for the Scholar Levels data
- `lib/` flat structure mixes services, data, types, hooks, and contexts

---

## 3. Ideal Target Architecture

```
nalara/
├── app/
│   ├── (public)/           # Group route: no AppShell wrapping needed
│   │   ├── page.tsx        # Landing
│   │   ├── about/
│   │   └── resources/
│   ├── (app)/              # Group route: protected by middleware
│   │   ├── dashboard/
│   │   ├── practice/
│   │   ├── learn/
│   │   ├── duel/
│   │   ├── mastery/
│   │   ├── profile/
│   │   ├── leaderboard/
│   │   ├── badges/
│   │   ├── tryout/
│   │   ├── assistant/
│   │   └── daily-challenge/
│   ├── admin/
│   ├── api/
│   ├── auth/
│   ├── offline/
│   └── layout.tsx
│
├── components/
│   ├── ui/                 # Atomic primitives only
│   │   ├── Button.tsx
│   │   └── Card.tsx
│   ├── layout/             # App-wide layout components
│   │   ├── AppShell.tsx    # (moved here from root)
│   │   ├── GlobalNav.tsx   # (moved here from root)
│   │   └── Navbar.tsx      # Public-only header
│   ├── features/           # Domain-specific components
│   │   ├── duel/
│   │   ├── dashboard/      # VideoSection, QuickActionsSection, ScholarPath
│   │   ├── practice/
│   │   └── admin/
│   └── shared/             # Cross-feature components
│       ├── BadgeUnlockModal.tsx
│       ├── SessionRecapModal.tsx
│       ├── StoreModal.tsx
│       ├── StudentCard.tsx
│       ├── StudentCardModal.tsx
│       ├── DomainRadarChart.tsx
│       ├── FollowButton.tsx
│       ├── FollowListModal.tsx
│       ├── Confetti.tsx
│       ├── MathRenderer.tsx
│       ├── InstallBanner.tsx
│       └── OfflineBanner.tsx
│
├── hooks/
│   ├── use-admin.ts
│   ├── use-mobile.ts         (keep, despite currently unused — useful)
│   ├── use-install-prompt.ts (moved from lib/)
│   └── use-draggable-scroll.ts (NEW — extracted from dashboard)
│
├── lib/
│   ├── supabase/            # (unchanged)
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── admin.ts
│   ├── i18n/               # NEW grouping
│   │   ├── translations.ts
│   │   └── LanguageContext.tsx
│   ├── data/               # NEW grouping — pure static data
│   │   ├── modules.ts
│   │   ├── badges.ts
│   │   ├── levels.ts       (NEW — extracted from dashboard + mastery)
│   │   └── themes.ts       (renamed from store.ts)
│   ├── services/           # NEW grouping — Supabase-touching functions
│   │   ├── duel.ts
│   │   ├── social.ts
│   │   ├── feed.ts
│   │   └── challenges.ts
│   ├── types.ts            # Type interfaces only (no functions)
│   ├── transformers.ts     # NEW — profileToLegacyMetadata, legacyMetadataToDbPatch
│   ├── adaptive.ts         # (unchanged)
│   ├── audio.ts            # (unchanged)
│   ├── utils.ts            # cn() + shared pure utilities
│   └── env.ts              # NEW — IS_DEV, environment constants
│
├── contexts/               # NEW — React context providers
│   └── AuthProvider.tsx    (moved from components/)
│
├── middleware.ts
├── next.config.ts
└── tsconfig.json
```

---

## 4. Refactoring Roadmap

Each phase is independent and leaves all features working.

### Phase 1 — Delete Dead Code (0 risk)
- [ ] Delete `components/layout/AppLayout.tsx`
- [ ] Delete `hooks/use-mobile.ts` (or keep if future use intended)

### Phase 2 — Extract Shared Constants (low risk)
- [ ] Create `lib/env.ts` with `IS_DEV` and `IS_PROD`
- [ ] Replace all 5 inline `IS_DEV` declarations with import
- [ ] Create `lib/data/levels.ts` with the `LEVELS` array
- [ ] Remove duplicate `LEVELS` from `dashboard/page.tsx` and `mastery/page.tsx`
- [ ] Add `DOMAIN_KEYS` export to `lib/modules.ts` (or `lib/data/modules.ts`)
- [ ] Remove duplicate `MODULES_LIST` from `dashboard/page.tsx` and `mastery/page.tsx`

### Phase 3 — Extract Reusable Hooks (low risk)
- [ ] Create `hooks/use-draggable-scroll.ts`
  - Accepts an `onDragStart`/`onClick` discriminator pattern
  - Replace both `VideoSection` and `QuickActionsSection` drag logic
- [ ] Move `lib/useInstallPrompt.ts` → `hooks/use-install-prompt.ts`
  - Update import in `components/InstallBanner.tsx`

### Phase 4 — Reorganize `lib/` (medium risk — many import paths change)
- [ ] Create `lib/i18n/` directory
  - Move `lib/translations.ts` → `lib/i18n/translations.ts`
  - Move `lib/LanguageContext.tsx` → `lib/i18n/LanguageContext.tsx`
  - Update all imports of `@/lib/LanguageContext` and `@/lib/translations`
- [ ] Create `lib/data/` directory
  - Move `lib/modules.ts` → `lib/data/modules.ts`
  - Move `lib/badges.ts` → `lib/data/badges.ts`
  - Rename `lib/store.ts` → `lib/data/themes.ts` (rename CARD_THEMES stays, file renamed)
  - Create `lib/data/levels.ts`
- [ ] Create `lib/services/` directory
  - Move `lib/duel.ts` → `lib/services/duel.ts`
  - Move `lib/social.ts` → `lib/services/social.ts`
  - Move `lib/feed.ts` → `lib/services/feed.ts`
  - Move `lib/challenges.ts` → `lib/services/challenges.ts`
- [ ] Split `lib/types.ts`
  - Keep interfaces in `lib/types.ts`
  - Move `profileToLegacyMetadata`, `legacyMetadataToDbPatch` → `lib/transformers.ts`
- [ ] Update all import paths throughout codebase

### Phase 5 — Split Large Page Files (medium risk)
- [ ] Extract `VideoSection` → `components/features/dashboard/VideoSection.tsx`
- [ ] Extract `QuickActionsSection` → `components/features/dashboard/QuickActionsSection.tsx`
- [ ] Extract `ScholarPath` (the game-map section) → `components/features/dashboard/ScholarPath.tsx`
- [ ] Extract `LEVELS` constant to `lib/data/levels.ts` (prerequisite: Phase 2)
- [ ] `dashboard/page.tsx` reduces from ~1330 to ~400 lines

### Phase 6 — Reorganize Components (low risk)
- [ ] Move `components/AppShell.tsx` → `components/layout/AppShell.tsx`
- [ ] Move `components/GlobalNav.tsx` → `components/layout/GlobalNav.tsx`
- [ ] Create `components/shared/` and move all non-layout non-feature components there
- [ ] Update all import paths

### Phase 7 — Fix Inconsistencies (low risk)
- [ ] Remove hard-coded email from `hooks/use-admin.ts` — replace with env var or DB-only check
- [ ] Extract dev mock data from `AuthProvider.tsx` → `lib/dev/mockData.ts`
- [ ] Deduplicate `logActivityAdmin`: refactor `lib/services/feed.ts:logActivity` to accept an optional Supabase client parameter, import it in the score-duel API route

---

## 5. Dependency Graph (Current → Target import paths)

| Old path | New path |
|---|---|
| `@/lib/LanguageContext` | `@/lib/i18n/LanguageContext` |
| `@/lib/translations` | `@/lib/i18n/translations` |
| `@/lib/modules` | `@/lib/data/modules` |
| `@/lib/badges` | `@/lib/data/badges` |
| `@/lib/store` | `@/lib/data/themes` |
| `@/lib/duel` | `@/lib/services/duel` |
| `@/lib/social` | `@/lib/services/social` |
| `@/lib/feed` | `@/lib/services/feed` |
| `@/lib/challenges` | `@/lib/services/challenges` |
| `@/lib/useInstallPrompt` | `@/hooks/use-install-prompt` |
| `@/components/AppShell` | `@/components/layout/AppShell` |
| `@/components/GlobalNav` | `@/components/layout/GlobalNav` |
