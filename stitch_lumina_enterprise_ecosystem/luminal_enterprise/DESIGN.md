---
name: Luminal Enterprise
colors:
  surface: '#f9f9f7'
  surface-dim: '#dadad8'
  surface-bright: '#f9f9f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f4f2'
  surface-container: '#eeeeec'
  surface-container-high: '#e8e8e6'
  surface-container-highest: '#e2e3e1'
  on-surface: '#1a1c1b'
  on-surface-variant: '#474551'
  inverse-surface: '#2f3130'
  inverse-on-surface: '#f1f1ef'
  outline: '#787582'
  outline-variant: '#c9c4d2'
  surface-tint: '#5d53a3'
  primary: '#070031'
  on-primary: '#ffffff'
  primary-container: '#1e0e62'
  on-primary-container: '#877dd1'
  inverse-primary: '#c7bfff'
  secondary: '#7526e1'
  on-secondary: '#ffffff'
  secondary-container: '#8f49fc'
  on-secondary-container: '#fffbff'
  tertiary: '#1c0003'
  on-tertiary: '#ffffff'
  tertiary-container: '#490011'
  on-tertiary-container: '#ed4f65'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5deff'
  primary-fixed-dim: '#c7bfff'
  on-primary-fixed: '#19065e'
  on-primary-fixed-variant: '#453b8a'
  secondary-fixed: '#ecdcff'
  secondary-fixed-dim: '#d5bbff'
  on-secondary-fixed: '#270058'
  on-secondary-fixed-variant: '#5e00c2'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#92002a'
  background: '#f9f9f7'
  on-background: '#1a1c1b'
  surface-variant: '#e2e3e1'
typography:
  display-lg:
    fontFamily: Syne
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Syne
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Syne
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Syne
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-padding: 24px
  gutter: 20px
  margin-safe: 32px
---

## Brand & Style
The design system embodies a "High-Energy Professionalism." It is designed for an Enterprise AI Agent Ecosystem where the UI feels like a living, breathing digital organism—responsive, intelligent, and premium. The target audience is high-level stakeholders and technical operators who require both clarity and a sense of "the future" in their daily workflows.

The style is a hybrid of **Glassmorphism** and **Corporate Modernism**, elevated by an **Aurora aesthetic**. It utilizes creamy, organic base tones to reduce eye strain, contrasted with vibrant, iridescent accents that signify AI activity and data vitality. Subtle film grain textures are applied to gradient backgrounds to prevent digital banding and add a tactile, high-end print quality.

## Colors
The palette is anchored by a creamy off-white base (`#FAFAF8`), providing a warm, sophisticated alternative to pure white. 

- **Deep Indigo (#1E0E62):** Used for primary navigation, high-level headers, and text to ensure grounding and authority.
- **Electric Violet (#7B2FE7):** The "Intelligence" color. Used for active AI states, primary buttons, and core brand moments.
- **Coral Rose, Mint Teal, Golden Amber:** Functional accents used for status indicators, data visualization categories, and secondary CTAs to inject energy and heat into the interface.
- **Gradients:** Backgrounds should utilize "Aurora" mesh gradients blending Electric Violet and Mint Teal at low opacities (5-10%) over the creamy base.

## Typography
The system uses a dual-font strategy. **Syne** provides a geometric, future-forward impact for headings, conveying innovation through its unique character widths. **Plus Jakarta Sans** handles all functional and body text, offering high legibility with a soft, approachable humanist touch.

- **Headlines:** Use tighter letter-spacing and bold weights to create a sense of density and importance.
- **Body:** Maintain generous line-heights (1.5x+) to ensure readability in data-dense enterprise environments.
- **Labels:** Use semi-bold or bold weights to distinguish metadata from body content.

## Layout & Spacing
The layout follows a **Fluid Grid** philosophy with wide margins to create a "gallery" feel. 

- **Desktop:** 12-column grid with 20px gutters. Content is often grouped into "Glass Modules" that span 3, 4, or 6 columns.
- **Mobile:** 4-column grid with 16px margins.
- **Spacing Rhythm:** Based on an 8px linear scale. Use 24px (3x) for standard component padding and 48px (6x) for section vertical spacing to maintain airiness.

## Elevation & Depth
Depth is created through **Glassmorphism** rather than traditional shadow casting. 

- **Surface Strategy:** Layers are built using semi-transparent backgrounds (`rgba(250, 250, 248, 0.7)`) with a `24px` backdrop-blur. 
- **Borders:** Every card or modal must have a 1px solid border. Use a linear gradient for the border (Top-Left: White/0.4 to Bottom-Right: Primary/0.1) to simulate a light-catching edge.
- **Shadows:** Use a single "Ambient Glow." A very soft, wide-spread shadow (`0 4px 24px rgba(0,0,0,0.06)`) is applied only to the primary floating container to give it a "hovering" effect over the Aurora background.

## Shapes
The system balances two distinct radii:
- **Modules & Cards:** Use a consistent **20px radius** (`rounded-xl` equivalent) to create a soft, friendly container for complex data.
- **Interactive Elements:** Buttons and small tags use a **Pill-shape** (fully rounded) to contrast against the structured card containers and signify "touchability."

## Components

- **Buttons:** Pill-shaped with a vibrant fill (Electric Violet). On hover, they emit a soft outer glow (`box-shadow`) matching their background color.
- **Inputs:** Minimalist style. No container box by default; only a subtle bottom border. Upon focus, the label "floats" upward using a small caps style, and the bottom border transforms into a 2px gradient.
- **Cards:** The primary container. Features the 20px corner radius, frosted glass effect, and the 1px iridescent border.
- **Tooltips:** Heavily blurred frosted glass with white text. They should appear to "shimmer" slightly when triggered.
- **Avatars:** Strictly **Rounded-Square** with a 12px radius for small and 20px for large, distinguishing people/agents from the pill-shaped action buttons.
- **AI Agent Triggers:** Components that represent AI activity should feature a slow-pulsing "iridescent shimmer" animation across their border or background.