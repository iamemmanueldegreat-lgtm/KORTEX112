# Design System Strategy: The Kinetic Lens

## 1. Overview & Creative North Star
**The Creative North Star: "Kinetic Precision"**

This design system is built to feel like high-performance machinery—fast, frictionless, and impossibly sharp. We are moving away from the "friendly classroom" aesthetic of traditional edtech and toward the "elite performance" vibe of high-end engineering tools like Linear or specialized fintech platforms.

The "Kinetic Precision" philosophy dictates that the UI should feel like it's in motion even when static. We achieve this through **intentional asymmetry**, where heavy typographic headers are balanced by wide-open negative space, and **tonal depth**, where the "Deep Obsidian" base isn't a flat void, but a series of layered, translucent plates. We don't use boxes; we use *coordinates* in a digital space.

---

## 2. Colors: High-Voltage Contrast
The palette is designed to maintain a "dark mode first" editorial feel, using the Primary Accent as a surgical strike of energy against the Deep Obsidian void.

### Core Palette (Material Design Tokens)
- **Background & Surface:** `surface: #0e0e0e` | `surface_container_lowest: #000000`
- **Primary (The Spark):** `primary_container: #d1fc00` (Voltage Lime)
- **Secondary (The Focus):** `secondary: #9093ff` (Electric Indigo)
- **Error:** `error: #ff7351`

### The "No-Line" Rule
**Borders are a failure of hierarchy.** In this system, you are prohibited from using 1px solid borders to define sections. Instead, use background shifts. 
*   *Example:* A navigation sidebar should be `surface_container_low`, while the main content area sits on `surface`. The "edge" is created by the color transition, not a line.

### Surface Hierarchy & Nesting
Think of the UI as stacked sheets of obsidian glass.
1.  **Level 0 (The Floor):** `surface_container_lowest` (#000000) for the deepest background layers.
2.  **Level 1 (The Content Base):** `surface` (#0e0e0e) for the primary workspace.
3.  **Level 2 (The Interactive Layer):** `surface_container` (#1a1919) for nested cards or dashboard modules.
4.  **Level 3 (The Elevated Layer):** `surface_container_highest` (#262626) for modals and pop-overs.

### The "Glass & Signature Texture" Rule
To elevate the "Hyper-Growth" vibe, apply `backdrop-blur: 20px` to all floating elements. Use a subtle linear gradient on primary CTAs—transitioning from `primary` (#f4ffc6) to `primary_container` (#d1fc00) at a 135-degree angle—to give buttons a tactile, "lit from within" glow.

---

## 3. Typography: Editorial Tech
We use **Plus Jakarta Sans** exclusively. It provides a geometric foundation with a modern, "tech-forward" spirit.

*   **Display (The Statement):** Use `display-lg` (3.5rem) with `-0.04em` letter spacing and `Bold` weight. These are for "Big Wins" and high-growth milestones.
*   **Headlines (The Anchor):** `headline-md` (1.75rem) should be `SemiBold`. Place these with generous top-padding to let the content breathe.
*   **Body (The Utility):** `body-lg` (1rem) for general reading. Maintain a line height of `1.6` to ensure that even dense educational material feels approachable.
*   **Label (The Metadata):** `label-md` (0.75rem) in `Medium` weight, uppercase with `0.05em` tracking for technical data or progress indicators.

---

## 4. Elevation & Depth: Tonal Layering
Traditional shadows look "muddy" on obsidian backgrounds. We use light to define space.

*   **The Layering Principle:** Depth is achieved by placing a `surface_container_high` card on a `surface` background. The slight lift in value is all the eye needs to perceive a change in plane.
*   **Ambient Shadows:** For floating modals, use a custom shadow: `0px 24px 48px rgba(0, 0, 0, 0.8)`. Do not use grey. If the element is over a color-rich area, tint the shadow with 4% of the `secondary` (Indigo) to create a natural "occlusion" effect.
*   **The "Ghost Border" Fallback:** If accessibility requires a border (e.g., in high-contrast situations), use the `outline_variant` token at **15% opacity**. It should be a suggestion of a line, not a physical barrier.

---

## 5. Components: Sharp & Approachable

### Buttons
*   **Primary:** `primary_container` background, `on_primary_container` text. Roundedness: `DEFAULT` (8px). 
*   **Secondary:** Ghost style. No background, `outline_variant` ghost border (20% opacity), `primary` text.
*   **Interaction:** On hover, the primary button should "bloom"—add a subtle outer glow (0px 0px 12px) using the `primary` color at 30% opacity.

### Kinetic Cards
*   **Styling:** Never use dividers. Use `surface_container_low` as the card base. 
*   **Glassmorphism:** For featured educational content, use a semi-transparent `surface_variant` (40% opacity) with a `backdrop-filter: blur(12px)`. This makes the card feel like it’s floating in the "obsidian" space.

### Input Fields
*   **Style:** `surface_container_highest` background. No border. 
*   **Focus State:** Instead of a full border highlight, use a 2px left-accent bar of `secondary` (Indigo) and a very subtle inner-glow. This mimics the "focus mode" of elite IDEs.

### Specialized Edtech Components
*   **Progress Orbs:** Instead of flat progress bars, use "Glow Traces." A thin `surface_container_highest` track with a `primary` (Voltage Lime) glowing line that has a `blur(2px)` shadow behind it.
*   **Growth Nodes:** Small, 8px rounded chips for tags/skills. Use `secondary_container` with `secondary` text for a "cold/tech" feel.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical layouts. Push your headlines to the far left and your data visualizations to the right with "awkward" (but intentional) amounts of space between them.
*   **Do** use "Voltage Lime" sparingly. It is a laser, not a paint bucket. If everything is bright, nothing is important.
*   **Do** embrace the "Deep Obsidian." Let the black space act as a premium frame for the content.

### Don't:
*   **Don't** use 1px solid dividers. Use a 24px or 32px vertical gap from the Spacing Scale instead.
*   **Don't** use standard "Drop Shadows" from a UI kit. They look dated. Stick to tonal shifts and blurs.
*   **Don't** use rounded corners larger than 12px (xl). We want "Sharp yet approachable," not "Bubbles and Playful." The 8px (DEFAULT) is your sweet spot.