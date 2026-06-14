---
name: Cinematic Brutalist
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#bac9cc'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#849396'
  outline-variant: '#3b494c'
  surface-tint: '#00daf3'
  primary: '#c3f5ff'
  on-primary: '#00363d'
  primary-container: '#00e5ff'
  on-primary-container: '#00626e'
  inverse-primary: '#006875'
  secondary: '#c8c6c2'
  on-secondary: '#30312e'
  secondary-container: '#494946'
  on-secondary-container: '#bab8b4'
  tertiary: '#ffeac0'
  on-tertiary: '#3e2e00'
  tertiary-container: '#fec931'
  on-tertiary-container: '#6f5500'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#9cf0ff'
  primary-fixed-dim: '#00daf3'
  on-primary-fixed: '#001f24'
  on-primary-fixed-variant: '#004f58'
  secondary-fixed: '#e4e2dd'
  secondary-fixed-dim: '#c8c6c2'
  on-secondary-fixed: '#1b1c19'
  on-secondary-fixed-variant: '#474744'
  tertiary-fixed: '#ffdf96'
  tertiary-fixed-dim: '#f3bf26'
  on-tertiary-fixed: '#251a00'
  on-tertiary-fixed-variant: '#594400'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
  text-muted: '#6B6B6B'
  hairline-border: rgba(242, 240, 235, 0.08)
typography:
  display-xl:
    fontFamily: Playfair Display
    fontSize: 120px
    fontWeight: '900'
    lineHeight: 110px
    letterSpacing: -0.04em
  display-xl-mobile:
    fontFamily: Playfair Display
    fontSize: 64px
    fontWeight: '900'
    lineHeight: 60px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 64px
    fontWeight: '900'
    lineHeight: 72px
  headline-md:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  body-lg:
    fontFamily: DM Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.1em
spacing:
  margin-page: 4rem
  margin-mobile: 1.5rem
  gutter: 1rem
  section-gap: 8rem
  unit: 4px
---

## Brand & Style

The design system is defined by **Cinematic Brutalism**—a synthesis of high-fashion editorial layouts and technical, raw structuralism. It is designed for an elite AI audience that values speed, precision, and an uncompromising aesthetic. 

The atmosphere is heavy, atmospheric, and immersive. By eschewing modern UI tropes like shadows and cards, the system relies entirely on typographic scale, negative space, and a constant, organic film grain (`feTurbulence`) to create a sense of tactile depth. The visual language is intentional, sharp, and high-tempo, evoking the feeling of a prestige cinema title sequence or a high-end technical terminal.

## Colors

The palette is rooted in a near-pure black background with a warm tint, providing a sophisticated foundation that prevents the starkness of true black. 

- **Neutral (#0A0A0A):** The void. Used for all primary surfaces.
- **Secondary (#F2F0EB):** Paper White. Used for primary content and headlines to ensure high legibility and an editorial feel.
- **Primary (#00E5FF):** Signal Cyan. A high-energy, technical accent reserved for critical interactive elements, progress indicators, and data highlights.
- **Text-Muted (#6B6B6B):** Used for metadata, secondary labels, and supporting copy to maintain a strict visual hierarchy.

## Typography

Typography is the primary architect of this design system. We utilize three distinct typefaces to create a narrative flow:

1.  **Playfair Display (Ultra-Heavy Italic):** Used for headlines and display text. The high-contrast serif and aggressive slant provide a "cinematic" and dramatic tone.
2.  **DM Sans:** The workhorse for body copy. Its neutral, grotesque construction provides a clean, modern counterpoint to the display serif.
3.  **JetBrains Mono:** Dedicated to metrics, status indicators, and technical labels. It anchors the "AI" and "Data" aspects of the brand with monospaced precision.

All display text should utilize tight letter-spacing to enhance the brutalist impact.

## Layout & Spacing

This design system uses a **Fluid Grid** with wide gutters and expansive margins to give content room to breathe. 

- **Margins:** Large 64px (4rem) page margins on desktop create a frame-like effect, emphasizing the "cinematic" aspect.
- **Sectioning:** Content is separated by large vertical gaps (8rem+) rather than containers or background changes.
- **Hairlines:** Use 1px borders with 8% opacity of Paper White to define sections when typographic hierarchy alone is insufficient. These borders should be sharp, spanning the full width of the container or column.

## Elevation & Depth

Depth is achieved through **texture and layering** rather than shadows.

- **Film Grain:** A global SVG `feTurbulence` filter is applied to the top-most layer of the UI. This grain should be subtle (approx. 15-20% opacity) and provide a tactile, analog feel to the digital surface.
- **No Shadows:** Shadows are strictly prohibited. Objects exist on a single plane or are layered using opacity and z-index.
- **Interaction Depth:** When an element is active, use a solid fill of Signal Cyan or a high-contrast shift in typography rather than lifting the element.
- **Background Blurs:** Use sparingly behind technical overlays to maintain legibility without breaking the minimalist aesthetic.

## Shapes

The shape language is **Sharp (0px)**. All containers, buttons, and input fields must feature 90-degree angles. This reinforces the brutalist nature of the design system and ensures a disciplined, technical appearance. 

Visual interest is created through the intersection of horizontal and vertical hairline borders rather than through corner treatments.

## Components

### Buttons
Buttons are stark and functional. 
- **Primary:** Solid Paper White background with Black text, sharp corners.
- **Ghost:** 1px hairline border (Paper White at 0.08 opacity) with monochromatic text. On hover, the border becomes Signal Cyan.
- **Technical:** Use JetBrains Mono for button labels to emphasize the utility.

### Input Fields
Inputs consist of a single bottom-border (1px). The label sits above in `label-caps` (JetBrains Mono). Upon focus, the bottom border transitions to Signal Cyan.

### Cards & Containers
Do not use traditional cards. Use section dividers (full-width hairlines) to group content. Content "groups" should be identified by a leading monospaced index (e.g., [01], [02]) in Signal Cyan.

### Lists
Lists are separated by thin horizontal hairlines. On hover, the entire list row should have a subtle increase in the film grain intensity or a shift to a slightly lighter background (e.g., #111111).

### Status Indicators
Use Signal Cyan for active AI processes or data metrics. Use `data-mono` for all numerical values. Status icons should be simple, geometric, and 1px stroke weight.