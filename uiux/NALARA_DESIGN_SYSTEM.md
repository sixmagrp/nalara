# NALARA Design System

**Status:** Approved baseline; implementation pending  
**Version:** 1.0  
**Scope:** Responsive web app and PWA  
**Audience:** Product, design, and engineering

This is the approved visual and interaction baseline for NALARA design work. It is the source of rules for new work and a migration target for existing screens. Existing pages are not considered migrated until their implementation has been reviewed. The system is approved by the founder; its resonance with students remains a product hypothesis to validate.

## 1. Product design principles

### The product promise

NALARA helps students prepare for UTBK by practicing and understanding material. The interface should make the next learning action clear, explain progress without exaggerating it, and keep attention on the question or lesson.

### Principles

1. **Clarity before decoration.** A student should understand what to do next without decoding visual effects.
2. **Progress is earned and legible.** Show practice, accuracy, and progress as measured. Never imply mastery from weak or missing evidence.
3. **Energy has a job.** Use celebratory color and motion for meaningful milestones. Keep ordinary study screens calm.
4. **One product, contextual expression.** Practice, assistant, dashboard, and duel may have distinct layouts, but share type, spacing, control behavior, and semantic colors.
5. **Mobile is a primary surface.** Design for narrow screens, touch, interrupted sessions, and variable network conditions.
6. **Accessible by default.** Color is never the only signal; keyboard, reduced motion, and readable contrast are part of the component definition.

## 2. Proposed visual direction

### Direction: focused learning with earned energy

Use the green learning palette already present across the application as the NALARA brand anchor. Pair it with warm amber for earned rewards and cool blue for information and focus. Use generous whitespace, clear typography, and restrained depth. The product should feel encouraging and capable, not childish or arcade-like.

### Reconcile existing visual directions

- `app/globals.css` and most current screens use green, mint, amber, blue, and green-tinted neutrals.
- `uiux/nalara_axiom/DESIGN.md` proposes a separate indigo palette, glass surfaces, asymmetry, and a strict no-border rule. Those choices are not consistently present in the product and conflict with current shared components.
- The duel screens use a dark indigo/purple arena treatment. Keep that as a possible feature theme, not as the global brand palette.

**Decision:** green is the product brand, amber is reward, and blue is informational/focus. Keep borders when they clarify control boundaries or improve accessibility. Do not require glass effects, gradients, or asymmetric layouts as global rules.

### Protected product areas

Keep the current information architecture, task flow, and core interactions for these areas during visual-system adoption:

- **Learning Path** (`/learn`): retain the current module discovery and learning-entry flow.
- **Settings / Profile** (`/profile`): retain the current profile and learning-preference workflows.
- **Practice** (`/practice`): retain the current topic selection, question answering, feedback, and session flow.

The design system may improve color, type, spacing, component consistency, responsive behavior, and accessibility in these areas. Changes to their structure, navigation, or core behavior need a separate product decision.

### First migration targets

Apply the approved visual system to these areas first:

- **Dashboard** (`/dashboard`): improve hierarchy and visual consistency while preserving current actions and information architecture unless a separate product decision approves a change.
- **Duel** (`/duel` and duel states): align typography, controls, spacing, status feedback, and accessibility with the shared system. A dark arena palette may remain as a contained feature theme.
- **AI Assistant** (`/assistant`): align layout and chat components with the system while keeping assistant behavior and scope changes separate from visual migration.

The distinction is deliberate: protected areas should retain their existing structure; first migration targets may receive visual redesign, but changes to product behavior still require a separate decision.

## 3. Design tokens

Tokens below are the proposed semantic contract. Raw palette values are primitives; components should consume semantic tokens rather than inventing new hex values.

### Color primitives

| Token | Value | Intended use |
|---|---|---|
| `brand-50` | `#F0FDF4` | Very subtle brand wash |
| `brand-100` | `#DCFCE7` | Selected and supportive surfaces |
| `brand-200` | `#BBF7D0` | Decorative borders and charts |
| `brand-400` | `#4ADE80` | Decorative highlights; avoid small text |
| `brand-500` | `#22C55E` | Illustration, chart, and non-text accent |
| `brand-600` | `#16A34A` | Strong accent and hover treatment where contrast permits |
| `brand-700` | `#15803D` | Primary controls and brand text on light surfaces |
| `brand-800` | `#166534` | Primary-control hover and emphasis |
| `brand-900` | `#14532D` | Deep brand emphasis |
| `reward-50` | `#FFFBEB` | Reward surface |
| `reward-700` | `#B45309` | Reward text and icon on light surfaces |
| `info-50` | `#F0F9FF` | Information surface |
| `info-700` | `#0369A1` | Information text and icon |
| `danger-50` | `#FEF2F2` | Error surface |
| `danger-700` | `#B91C1C` | Error text and icon |
| `neutral-0` | `#FFFFFF` | Raised surface |
| `neutral-50` | `#F8FAF9` | Quiet surface |
| `neutral-100` | `#EEF3EF` | Subtle surface and disabled background |
| `neutral-200` | `#DDE6DF` | Default border |
| `neutral-400` | `#8A9A8F` | Decorative/disabled content only |
| `neutral-600` | `#53645A` | Secondary text |
| `neutral-700` | `#3D4D43` | Strong secondary text |
| `neutral-900` | `#14251A` | Primary text |

### Semantic color roles

| Semantic token | Proposed value | Rule |
|---|---|---|
| `page` | `#F7FEFB` | Main application canvas |
| `surface` | `#FFFFFF` | Cards, menus, and input surfaces |
| `surface-subtle` | `#F0F7F2` | Nested or selected low-emphasis areas |
| `text-primary` | `#14251A` | Headings and primary content |
| `text-secondary` | `#53645A` | Supporting text |
| `text-muted` | `#53645A` | Readable metadata; do not use pale green for essential text |
| `border` | `#DDE6DF` | Control boundaries and card edges |
| `action-primary` | `#15803D` | Primary button background and brand text |
| `action-primary-hover` | `#166534` | Hover/pressed background |
| `on-action-primary` | `#FFFFFF` | Text/icon on primary action |
| `selection` | `#DCFCE7` | Selected state background; pair with dark text |
| `focus` | `#0369A1` | Visible keyboard focus ring |
| `success` | `#15803D` | Success text/icon, alongside a label or icon |
| `warning` | `#B45309` | Warning text/icon, alongside a label or icon |
| `danger` | `#B91C1C` | Error text/icon, alongside a label or icon |
| `info` | `#0369A1` | Informational text/icon, alongside a label or icon |

**Contrast rule:** normal text must meet WCAG AA 4.5:1; large text and meaningful non-text controls must meet 3:1. White text on the current bright green `#22C55E` is not approved for button labels. Use the darker `action-primary` token for filled primary actions. Recheck exact rendered combinations before shipping tokens.

### Typography

Inter is the current product typeface. Keep it as the working default; revisit only with a concrete readability or brand reason.

| Style | Size / line height | Weight | Use |
|---|---|---:|---|
| `display` | clamp(2.5rem, 6vw, 4.5rem) / 1.0 | 800 | Marketing hero only |
| `heading-1` | 2.25rem / 1.15 | 750–800 | Page title or major section |
| `heading-2` | 1.75rem / 1.2 | 700–750 | Section heading |
| `heading-3` | 1.25rem / 1.3 | 650–700 | Card or subsection heading |
| `title` | 1rem / 1.4 | 600 | Controls and compact headings |
| `body` | 1rem / 1.55 | 400 | Default reading text |
| `body-sm` | 0.875rem / 1.5 | 400 | Supporting text |
| `label` | 0.75rem / 1.35 | 600 | Labels and compact metadata |
| `numeric` | inherit / 1.1 | 700 | Scores, counts, and timers; use tabular numerals |

Rules: body copy is left-aligned; do not use uppercase tracking for long labels; do not set essential text below 12px; use sentence case by default. Math explanations should use comfortable line spacing and must not clip KaTeX content.

### Spacing and layout

Use a 4px base spacing scale: `1: 4`, `2: 8`, `3: 12`, `4: 16`, `5: 20`, `6: 24`, `8: 32`, `10: 40`, `12: 48`, `16: 64`, `20: 80`, `24: 96`.

- Main content gutters: 16px mobile, 24px tablet, 32px desktop.
- Reading width: 65–72 characters for long explanations.
- Marketing/content maximum width: 1200px unless the content needs a narrower measure.
- Use a 12-column desktop grid; collapse to 4 columns on mobile.
- Breakpoints follow Tailwind defaults: 640, 768, 1024, 1280, 1536px. Design for the content, not the breakpoint label.
- Keep primary actions visible and reachable on mobile; account for safe areas and on-screen keyboards.

### Shape, borders, and elevation

| Token | Value | Use |
|---|---:|---|
| `radius-sm` | 8px | Compact controls and tags |
| `radius-md` | 12px | Inputs and standard buttons |
| `radius-lg` | 16px | Cards and menus |
| `radius-xl` | 24px | Feature panels and modals |
| `radius-pill` | 999px | Pills and intentionally pill-shaped actions |
| `shadow-1` | `0 1px 3px rgb(20 37 26 / 6%)` | Resting card |
| `shadow-2` | `0 6px 18px rgb(20 37 26 / 9%)` | Raised/hovered surface |
| `shadow-3` | `0 16px 40px rgb(20 37 26 / 14%)` | Modal/popover |

Use a border when it helps distinguish a control, surface, or selected state. Use shadows to communicate elevation, not as decoration. Avoid applying large radii to every nested element.

### Motion

| Token | Duration | Use |
|---|---:|---|
| `motion-fast` | 120ms | Press and focus feedback |
| `motion-standard` | 180ms | Hover and state transitions |
| `motion-enter` | 240ms | Small panel or card entrance |
| `motion-celebrate` | 400ms max | Meaningful learning milestone |

Use ease-out for entrances and ease-in for exits. Animate opacity and transform before layout dimensions. Never make success, instructions, or progression depend on animation. Honor `prefers-reduced-motion`; remove parallax, autoplay loops, and nonessential entrance movement when enabled.

## 4. Component contracts

### Buttons

- **Primary:** one highest-priority action per region; dark brand fill, white text; minimum 44px touch height.
- **Secondary:** neutral surface with a visible border; for a peer action.
- **Tertiary:** text or ghost style for low-emphasis actions.
- **Danger:** reserved for destructive actions; pair with clear language and confirmation where needed.
- Every button has hover, active, focus-visible, disabled, and loading states. Loading preserves button width and announces status accessibly.
- Use a link for navigation and a button for an action. Do not nest interactive controls.

### Inputs

- Always show a programmatic and visible label; placeholder text is an example, not a label.
- Provide default, hover, focus-visible, error, disabled, and read-only states.
- Associate help/error text with the input. Do not rely on border color alone to indicate an error.
- Use an appropriate input type, autocomplete, and mobile keyboard hint.

### Cards and panels

- A card groups related content or an action. Do not wrap every text block in a card.
- Define interactive cards as a single link/button target and provide a visible focus state.
- Use subtle border or surface contrast for resting cards; reserve elevation for hover or overlays.
- Keep decorative illustrations separate from labels and accessible descriptions.

### Feedback, status, and progress

- Success, warning, error, and information states use semantic icon + text + color.
- Progress indicators state what is being measured and, where possible, expose numeric progress to assistive technology.
- Distinguish “not started,” “in progress,” “complete,” and “unavailable”; do not use color alone.
- Celebrate completed learning actions; never use urgency or loss-framing to pressure a student into engagement.

### Dialogs and overlays

- Use a dialog for a focused task that needs attention; use a popover for short contextual controls.
- Dialogs need an accessible title, focus containment, Escape handling where safe, and focus restoration on close.
- On mobile, dialogs must fit the viewport and safe areas, with a clear close/cancel affordance.

## 5. Accessibility and quality gates

- Meet WCAG 2.2 AA for text contrast, focus visibility, keyboard operation, labels, and error identification.
- Use semantic landmarks and a sensible heading hierarchy; do not choose heading levels for their visual size.
- All functionality must work by keyboard. Focus must remain visible and not be obscured by sticky navigation.
- Targets should be at least 44×44 CSS px where practical; never below WCAG minimum target sizing without a documented reason.
- Support 200% zoom and reflow at 320 CSS px without horizontal page scrolling for ordinary content.
- Provide accessible names for icon-only controls. Decorative icons are hidden from assistive technology.
- Respect reduced motion and avoid flashing content.
- Test long Indonesian labels, large numbers, empty/error/loading states, and slow-network states.

## 6. Product-specific rules

- **Practice and lessons:** calm, high-contrast reading surfaces; protect question text, answer choices, and explanations from decorative competition.
- **Assistant:** readable chat measure, clear separation between student and assistant, visible failure states, and no implied certainty when the model is unsure.
- **Rewards:** amber communicates earned reward; it is not the default action color or a proxy for learning mastery.
- **Duel:** a dark arena may be used for match context, but interaction states, type scale, focus behavior, and accessibility remain consistent with the core system.
- **Landing page:** expressive display type and restrained motion are allowed; every motion should clarify the learning product or support a clear action.
- **Mascot and illustration:** optional supporting assets. They must not carry instructions or status alone, block content, or be required for task completion.

## 7. Implementation and adoption

### Source of truth

1. This document defines design intent and component behavior.
2. CSS custom properties in `app/globals.css` define implementation tokens.
3. Shared primitives in `components/ui/` implement common control behavior.
4. Screen-specific styles may extend tokens, but may not silently redefine semantic roles.

### Migration order

1. Review and approve the proposed visual direction and semantic palette.
2. Implement semantic CSS tokens and correct shared font/token wiring.
3. Migrate Button, Card, input, and focus styles; check contrast and keyboard behavior.
4. Migrate one representative flow: sign-in, practice, assistant, or dashboard.
5. Review screenshots at mobile and desktop sizes; log exceptions before broader migration.
6. Migrate remaining pages by shared component family, then remove obsolete one-off values.

Do not perform a repository-wide find-and-replace of colors. Different colors can currently represent brand, feedback, domain identity, or feature theme; migrate by meaning.

## 8. Governance and remaining validation

- Treat this document as the default standard for new and migrated work. Record exceptions here with a reason and affected surface.
- The green brand decision is accepted for this baseline. Reopening it requires new evidence or a concrete product need, not preference drift alone.
- A distinct global dark theme is not part of this baseline; the duel arena may continue as a feature-specific theme.
- A mascot is optional and is not required for compliance with this system.
- The protected Learning Path, Profile/Settings, and Practice structures must not be changed during a visual-only migration.
- Dashboard, Duel, and AI Assistant are the first visual migration targets.
- The visual palette and tone still need validation with UTBK learners. User feedback can refine the system without changing the protected product flows.

**Decision status:** Approved design baseline. Tokens are normative for new design work; app-wide adoption is pending implementation and rendered contrast/accessibility review.
