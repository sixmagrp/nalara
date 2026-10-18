# PRD-0001: NALARA Website Redesign

**Author:** fal | **Date:** 2026-07-11 | **Status:** In Review

## Problem Statement

NALARA is an existing UTBK/SNBT exam-prep platform for Indonesian high school students (grade 12) and gap-year candidates. The current product already delivers adaptive practice, gamification (streaks, levels, gems, badges), PvP duels, leaderboards, video lessons, and an AI tutor, and it works. However, the current website was built incrementally and needs to be regenerated from scratch: the UI/UX, information architecture, and visual design have not kept pace with the depth of the feature set, making the product feel inconsistent and harder to navigate than it should for a mobile-first, Gen Z, gamification-sensitive audience.

Students preparing for UTBK need a platform that feels as polished and habit-forming as the consumer apps they already use daily (games, TikTok, Duolingo). A dated or inconsistent interface undermines trust, engagement, and the perceived credibility of the platform versus paid competitors (Zenius, Ruangguru, conventional bimbel).

This PRD defines the requirements for a full redesign of the NALARA website — same feature set, rebuilt UI/UX and structure — so the product matches the ambition of its gamification and adaptive-learning model.

## Goals

**Primary Goal:** Rebuild NALARA's website with a consistent, polished, mobile-first design that preserves all existing functionality while improving clarity, navigation, and engagement.

**Secondary Goals:**
- Improve first-time user comprehension of what NALARA does and why it's different (landing page clarity).
- Make gamification elements (streaks, gems, levels, badges, duels, leaderboard) feel more rewarding and visually cohesive across every page.
- Strengthen mobile usability given the target audience is mobile-first.
- Establish a coherent design system (colors, typography, components) so future features ship consistently.

**Non-Goals:**
- No new backend logic, data models, or scoring/grading algorithms — this is a redesign, not a feature rebuild.
- No changes to the underlying adaptive difficulty algorithm or gamification reward values (points, gems, level curve) unless explicitly flagged as an open question.
- No native mobile app (iOS/Android) — out of scope, tracked separately on the long-term roadmap.
- No monetization/subscription changes in this phase.
- No changes to the 8 UTBK domains or question content itself.

## User Stories

- As **Arif (12th grader, primary user)**, I want a clear, motivating home/dashboard that shows my progress at a glance, so that I know exactly what to do each day without feeling overwhelmed.
- As **Sinta (gap-year student, primary user)**, I want the practice and duel experience to feel fast and rewarding on my phone, so that I stay motivated to study consistently without a school structure pushing me.
- As **Pak Budi (parent, secondary user)**, I want to understand what NALARA offers and see credible proof of value on the landing page, so that I feel confident it's worth my child's time.
- As **a new visitor**, I want to immediately understand what NALARA is and how it's different from Zenius/Ruangguru/bimbel, so that I decide to sign up.
- As **a returning user**, I want to see my streak, level, and today's recommended action the moment I log in, so that I keep my daily habit going.
- As **any user**, I want the practice, duel, leaderboard, and badge experiences to look and feel like one cohesive product, so that the app feels trustworthy and well-made.

## Requirements

### Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-0001-1 | Redesigned landing page communicating what NALARA is, the problem it solves, key features, and a clear sign-up call-to-action | Must Have |
| FR-0001-2 | Redesigned authentication flow (sign up / log in) with minimal friction | Must Have |
| FR-0001-3 | Redesigned dashboard/home showing at-a-glance: current streak, level/points/gems, today's recommended action, and progress toward active goals | Must Have |
| FR-0001-4 | Redesigned adaptive practice experience across the 8 UTBK domains, clearly showing current difficulty context and immediate feedback per question | Must Have |
| FR-0001-5 | Redesigned daily challenge experience that clearly signals it's a limited-time, high-reward daily activity | Must Have |
| FR-0001-6 | Redesigned PvP duel flow (lobby, matchmaking/waiting, countdown, battle, result) that feels fast-paced and exciting | Must Have |
| FR-0001-7 | Redesigned leaderboard showing global ranking and the user's "zone of competition" (nearby ranks) | Must Have |
| FR-0001-8 | Redesigned domain radar chart / analytics view showing strengths and weaknesses across the 8 domains | Must Have |
| FR-0001-9 | Redesigned badge & achievement gallery, including the unlock celebration moment | Must Have |
| FR-0001-10 | Redesigned before/after accuracy summary shown after a practice session | Should Have |
| FR-0001-11 | Redesigned "Scholar's Path" learning map view | Should Have |
| FR-0001-12 | Redesigned video lesson viewer (video, transcript, formula rendering, lesson progress) | Should Have |
| FR-0001-13 | Redesigned AI tutor chat interface | Should Have |
| FR-0001-14 | Redesigned public student profile/card page (shareable) | Should Have |
| FR-0001-15 | Redesigned admin dashboard for user/content oversight | Nice to Have |
| FR-0001-16 | Consistent empty/loading/offline states across all redesigned pages | Should Have |

### Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-0001-1 | **Performance** — Pages must load quickly on mid-range mobile devices and typical Indonesian mobile networks | Largest Contentful Paint under 2.5s on 4G |
| NFR-0001-2 | **Responsiveness** — All redesigned pages must be fully usable on mobile, tablet, and desktop | 100% of pages pass mobile usability check |
| NFR-0001-3 | **Consistency** — All pages follow one design system (color, type, spacing, components) | Zero one-off styles outside the design system in new pages |
| NFR-0001-4 | **Accessibility** — Core flows (auth, practice, dashboard) usable with standard screen readers and adequate color contrast | Meets WCAG 2.1 AA for text contrast |
| NFR-0001-5 | **Offline resilience** — Users get a clear, on-brand offline state instead of a broken page when connectivity drops | Offline state present on all core pages |
| NFR-0001-6 | **Feature parity** — No existing functionality is lost or degraded during redesign | 100% of current features present post-redesign |

## Acceptance Criteria

### FR-0001-1: Redesigned landing page

| # | Criteria |
|---|----------|
| 1 | Given a first-time visitor, when they land on the homepage, then they can state what NALARA does within 10 seconds of viewing the hero section |
| 2 | Given a visitor scrolling the landing page, when they reach the features section, then all core features (adaptive practice, duels, gamification, AI tutor) are represented |
| 3 | Given a visitor ready to sign up, when they click the primary CTA, then they are taken directly to the sign-up flow |

### FR-0001-3: Redesigned dashboard/home

| # | Criteria |
|---|----------|
| 1 | Given a logged-in user, when they open the dashboard, then their current streak, level, and gem count are visible without scrolling on mobile |
| 2 | Given a user with an active streak, when they view the dashboard, then a clear next action ("today's challenge," "continue practice") is presented |
| 3 | Given a user who has not studied today, when they view the dashboard, then the UI visually communicates streak risk |

### FR-0001-6: Redesigned PvP duel flow

| # | Criteria |
|---|----------|
| 1 | Given a user initiating a duel, when they select a domain and opponent, then they see a clear lobby/waiting state before the match starts |
| 2 | Given a duel in progress, when a question is answered, then the user immediately sees whether they were correct and their opponent's progress |
| 3 | Given a completed duel, when the result screen appears, then win/loss, points, and gems earned are clearly displayed |

### FR-0001-9: Redesigned badge & achievement gallery

| # | Criteria |
|---|----------|
| 1 | Given a user with unlocked and locked badges, when viewing the badge gallery, then locked badges are visually distinct from unlocked ones |
| 2 | Given a user who just unlocked a badge, when the unlock event fires, then a full-screen celebration moment is shown before returning to the previous screen |

## Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Landing page to sign-up conversion | Increase vs. current baseline | Sign-up funnel analytics |
| D7 retention | > 50% | Cohort retention tracking |
| DAU/MAU ratio | > 40% | Product analytics |
| % users with streak ≥ 7 days | > 35% | Streak field in user analytics |
| Task success rate on redesigned core flows (practice, duel, dashboard) | > 90% in usability testing | Moderated usability testing pre-launch |
| Mobile bounce rate on landing page | Decrease vs. current baseline | Web analytics |
| Support/confusion reports related to navigation | Decrease vs. current baseline | Support ticket tagging |

## Dependencies

- Existing gamification rules, reward values, and adaptive-difficulty logic (treated as fixed inputs, not redesigned here).
- Existing content: 8 UTBK domain question bank, video lessons, badge definitions.
- Brand identity elements already established (name origin, octopus mascot, green/forest palette, tagline "Belajar UTBK dengan cara berpikir, bukan menghafal").
- Decisions on the new design system (visual direction) needed before high-fidelity design work begins.

## Open Questions

- Should the redesign introduce a formal design system/brand refresh, or strictly modernize within the existing green/forest palette and mascot?
- Is the admin dashboard redesign in scope for this phase, or can it be deferred (currently marked Nice to Have)?
- Should any v1.1 roadmap items (dark mode, tournament mode, offline practice) be designed for now even if not built yet, to avoid future rework?
- What is the target launch/migration approach — full cutover, or phased rollout by page/flow?

## References

- Existing product brief: `NALARA_Product_Brief.html` (brand story, personas, market context, feature list, gamification detail, KPIs, roadmap)
- Current codebase: `D:\nalara` (Next.js 15 / React 19 / TypeScript / Supabase / Gemini AI)
