# The Design System: Technical & Editorial Specification

## 1. Overview & Creative North Star: "The Intellectual Sanctuary"

This design system is built to move math learning away from the cluttered, "gamified" tropes of traditional Ed-Tech and toward a high-end, professional-grade environment. We are not building a toy; we are building a tool for mastery.

**The Creative North Star: The Intellectual Sanctuary.**
Think of this as a premium digital gallery or a high-end architectural studio. The layout should feel quiet, intentional, and spacious. We achieve this by breaking the traditional "dashboard grid" through **intentional asymmetry**—large display typography offset against wide margins—and **tonal depth**. We replace rigid structural lines with soft, layered surfaces that mimic the physical stacking of fine paper and frosted glass.

---

## 2. Color Strategy: Tonal Sophistication

We eschew the "flat" look of generic UI in favor of a deep, atmospheric palette that uses light and tone to guide the eye.

### The Tonal Palette
*   **The Anchor (Primary):** `#2a14b4` (Primary) to `#4338ca` (Primary-Container). This is our "Intellectual Indigo." Use it sparingly for moments of success or critical action.
*   **The Canvas (Surface):** Our primary background is `#faf8ff`. We avoid pure `#ffffff` for the base to reduce eye strain during long problem-solving sessions.
*   **The Ink (On-Surface):** `#131b2e`. A deep charcoal that provides high-contrast readability without the harshness of pure black.

### The "No-Line" Rule
**Explicit Instruction:** You are prohibited from using 1px solid borders for sectioning. Boundaries must be defined solely through background color shifts or spacing.
*   **Surface Hierarchy:** Use the `surface-container` tiers to create hierarchy. A card (`surface-container-lowest`) should sit on a section (`surface-container-low`), which sits on the main background (`surface`). This creates a "soft-nesting" effect that feels architectural rather than boxy.

### The "Glass & Gradient" Rule
To elevate the experience, use **Glassmorphism** for persistent elements like sidebars or floating navigation.
*   **Implementation:** Use `surface-container-lowest` at 80% opacity with a `backdrop-filter: blur(20px)`.
*   **Signature Textures:** Main CTAs must use a subtle linear gradient from `primary` to `primary_container` (135° angle). This adds a "soul" and tactile quality that flat fills lack.

---

## 3. Typography: Editorial Authority

We use **Inter** not as a system font, but as a brand voice. The hierarchy is designed to feel like a high-end math journal.

*   **Display & Headline:** Use `display-lg` (3.5rem) and `headline-lg` (2rem) with tight letter-spacing (-0.02em). These should be used for chapter titles and "Aha!" moments.
*   **Title & Body:** `title-lg` (1.375rem) serves as the primary question text. `body-lg` (1rem) is for explanations. We use generous line-height (1.6) for body text to ensure mathematical formulas have "breathing room."
*   **Labeling:** `label-md` and `label-sm` should be used for metadata and micro-copy, always in `on_surface_variant` (#464554) to maintain a clear visual hierarchy.

---

## 4. Elevation & Depth: Tonal Layering

Depth in this system is a measure of "focus." The more important the element, the more it should "lift" through tone and ambient light.

*   **The Layering Principle:** 
    *   **Level 0 (Base):** `surface` (#faf8ff)
    *   **Level 1 (Sections):** `surface-container-low` (#f2f3ff)
    *   **Level 2 (Active Cards):** `surface-container-lowest` (#ffffff)
*   **Ambient Shadows:** For floating modals or "active" states, use extra-diffused shadows. 
    *   *Shadow Recipe:* `0 20px 40px rgba(19, 27, 46, 0.06)`. Note the use of the `on-surface` color (#131b2e) for the shadow tint rather than grey.
*   **The "Ghost Border" Fallback:** If accessibility requires a border (e.g., in high-contrast modes), use the `outline-variant` (#c7c4d7) at **15% opacity**. It should be felt, not seen.

---

## 5. Components: The Mathematical Primitives

### Buttons
*   **Primary:** `primary` to `primary-container` gradient. Large rounding (`xl` / 3rem). Horizontal padding: `8` (2.75rem).
*   **Secondary:** No background, no border. `on-surface` text with a subtle `surface-container-high` background on hover.

### Input Fields (The Workspace)
*   Forgo the "box." Use a `surface-container-low` background with `xl` (3rem) corners. 
*   On focus, transition the background to `surface-container-lowest` and apply an ambient shadow. This makes the input feel like it’s "opening up" for the user's thoughts.

### Cards & Progress Indicators
*   **Cards:** Use `lg` (2rem) or `xl` (3rem) corner radius. **Never use dividers.** Use the Spacing Scale (specifically `8` or `10`) to separate content within the card.
*   **Progress Staircase:** Instead of a linear progress bar, use a series of small, `xl` rounded chips. Completed steps use the `primary` color; upcoming steps use `surface-container-highest`.

### The "Focus Container" (Context Specific)
A specialized component for math problems. This is a large `surface-container-lowest` area with `xl` rounding, centered with massive horizontal margins. It should feel like a clean sheet of paper on a desk.

---

## 6. Do's and Don'ts

### Do
*   **Do** use white space as a functional tool. If an interface feels "busy," add spacing (Value `12` or `16`) rather than adding a divider.
*   **Do** use asymmetrical layouts. Place a large `display-sm` headline on the left and the interactive content slightly offset to the right.
*   **Do** use `surface-tint` sparingly for micro-interactions (e.g., a tiny dot indicating a new notification).

### Don'ts
*   **Don't** use 100% opaque borders. They create "visual noise" that increases cognitive load for students.
*   **Don't** use standard "drop shadows." If the shadow looks like a shadow, it’s too heavy. It should look like an "aura" of depth.
*   **Don't** center-align long-form body text. Keep it left-aligned to maintain the editorial "grid" feel.
*   **Don't** use the `error` color (#ba1a1a) aggressively. Use it for text only; for containers, use `error_container` with `on_error_container` text to keep the mood encouraging rather than punishing.