# Synth Era Design System

## Brand Direction

- Tone: premium, cinematic, futuristic
- Primary use case: limited-drop fashion storefront
- Visual priority: product-first storytelling with clean conversion paths

## Color

- Background: `#0A0A0A`
- Surface glow: neon violet family centered on `#7B2EFF`
- Primary text: `#FFFFFF`
- Secondary text: `#A0A0A0`
- Glass surface: translucent white overlays between 3% and 8% opacity
- Border stroke: soft white around 12% to 18% opacity

## Typography

- Display heading: condensed all-caps style for hero and page titles
- Accent script: handwritten violet accent used sparingly in hero moments
- Body type: modern sans serif for product copy, support content, and forms

## Spacing Scale

- Tight: `8px`
- Small: `12px`
- Base: `16px`
- Medium: `24px`
- Large: `32px`
- Section: `44px` to `80px`

## Radius

- Pill actions: `999px`
- Standard cards: `16px`
- Premium cards and panels: `32px`

## Elevation

- Base card shadow: deep soft shadow for glass panels
- Accent glow: used only on primary CTA and key product focal areas
- Avoid stacking multiple glow effects in one viewport region

## Components

### Header
- Sticky, translucent container
- Brand at left, nav centered, preorder CTA at right
- Collapses to menu button on mobile

### Buttons
- Primary: filled gradient with dark text
- Secondary: outlined or ghost style
- Hover behavior: subtle lift and stronger glow, never exaggerated bounce

### Cards
- Use translucent gradient background plus soft border
- Keep copy concise
- Prefer one clear action per card

### Product Cards
- Image or color-field visual on top
- Collection and status metadata in the header row
- Price and action pinned near the footer

### Forms
- Rounded pill inputs
- Strong focus ring in violet tint
- Keep form layouts short and vertically scannable

## Layout Rules

- Container max width: `1240px`
- Desktop hero: three-part composition with copy, stage visual, and support card
- Tablet: stack supporting card below hero visual
- Mobile: simplify to a single-column flow and remove oversized watermark text

## Motion

- Floating centerpiece animation is subtle and slow
- Hover transitions stay under 200ms
- Reserve stronger motion for hero or launch moments only

## Accessibility Guardrails

- Keep text contrast high on dark surfaces
- Ensure focus states are visible without relying on color alone
- Do not use motion that blocks reading or interaction
- Decorative visuals must not carry essential information alone
