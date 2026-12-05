---
name: payguard-fintech-design
description: Premium fintech UI design skill for PayGuard B2B payment platform. Applies when designing, building, or refactoring any PayGuard screen. Enforces Trust mood with finance-grade palette (ink navy, forest green, copper gold), collapsible sidebar, glassmorphism panels, accordion sections, animated KPI cards, micro-interactions, realistic seed data, 60-30-10 color rule, 8pt grid, WCAG AA compliance, and premium web patterns (hero stats, data tables, toast notifications, skeleton loaders).
---

# PayGuard Fintech Design Skill

**Mode: App | Type: B2B Finance Dashboard | Mood: Trust | Stack: React 18 + Vite + Tailwind CSS 3 + Lucide Icons**

PayGuard is a multi-tenant B2B dealer wallet and central payment management platform. Every screen must feel like a premium fintech product — not a generic SaaS template.

## 1. Brand Identity & Color System

### Primary Palette (60-30-10 Rule)
```
60% — Surfaces & Backgrounds
  paper:     #FAF8F5  (warm cream paper)
  bg-panel:  #FFFFFF  (card surfaces)
  bg-subtle: #F5F1EC  (alternating sections)

30% — Text & Structure
  ink-950:   #0C1118  (primary text, sidebar bg)
  ink-900:   #172430  (secondary headings)
  ink-800:   #243444  (body text)
  line:      #E8E2DA  (borders, dividers)
  line-dark: #D4CCC0  (active borders)

10% — Accent & Interactive
  brand-700: #163F35  (primary buttons, links — deep forest green)
  brand-600: #1F5648  (hover state)
  brand-500: #2F6B58  (focus rings)
  brand-50:  #EEF6F2  (success tint)
  copper-600:#9A4D2C  (kicker text, badges — warm brass)
  copper-500:#B8613A  (accents, logo icon)
  copper-400:#D4845E  (hover)
```

### Semantic Colors
```
  success:   emerald-600 #059669 / bg: emerald-50
  warning:   amber-600   #D97706 / bg: amber-50
  danger:    rose-600    #E11D48 / bg: rose-50
  info:      sky-600     #0284C7 / bg: sky-50
```

### Themeable Light Sidebar & Workspace Surfaces
```
  Default (Cream):
    canvas:        #FAF8F5  (--pg-canvas)
    sidebar-bg:    #FFFDF9  (--pg-sidebar-bg)
    sidebar-border:#E8E2DA  (--pg-sidebar-border)
    sidebar-hover: rgba(15,23,42,0.05)
    sidebar-active:#0C1118  (white text + copper #B8613A accent)
    sidebar-card:  #F7F4EF

  Oat Surface (data-pg-surface="oat"):
    canvas: #F7F2E9 | sidebar-bg: #FBF6EE | active: #1E1915 | accent: #C47047

  Sage Surface (data-pg-surface="sage"):
    canvas: #F1F4EE | sidebar-bg: #F5F9F3 | active: #163F35 | accent: #52A687

  Background Patterns (data-pg-background):
    default (soft radial green glow) | waves | contours | hexagons | light
  Pattern Intensity (data-pg-intensity):
    subtle (0.12) | soft (0.26) | clear (0.42)
```

## 2. Typography System

| Element | Font | Size | Weight | Tracking |
|---|---|---|---|---|
| Display headings | Newsreader (serif) | 36-48px | 500 | -0.02em |
| Section headings | Newsreader | 28-32px | 500 | -0.015em |
| Card headings | Public Sans | 16-18px | 600 | normal |
| Body text | Public Sans | 15-16px | 400 | normal |
| Table text | Public Sans | 14px | 400 | normal |
| Kicker/Overline | Public Sans | 11-12px | 600 | 0.08-0.18em |
| Numbers/KPI | Public Sans | 28-40px tabular-nums | 700 | -0.01em |
| Monospace data | JetBrains Mono / system-ui monospace | 13px | 400 | normal |

## 3. Component Design Tokens

### Panels & Cards
```
  radius:         16px (xl panels) / 12px (cards) / 8px (inputs, badges)
  shadow-card:    0 1px 3px rgba(12,17,24,0.06), 0 8px 24px -8px rgba(12,17,24,0.08)
  shadow-elevated:0 4px 12px rgba(12,17,24,0.08), 0 20px 48px -12px rgba(12,17,24,0.12)
  border:         1px solid var(--line)
  hover:          shadow-elevated + translateY(-1px), 200ms ease
```

### Buttons
```
  btn-primary:    bg-brand-700 text-white rounded-xl px-5 py-3 font-semibold
                  hover: bg-brand-600 shadow-md
                  active: bg-brand-800 scale(0.98)
                  disabled: opacity-50 cursor-not-allowed
  
  btn-secondary:  bg-white border-line text-ink-900 rounded-xl px-5 py-3 font-medium
                  hover: bg-paper border-line-dark
  
  btn-danger:     bg-rose-600 text-white rounded-xl px-5 py-3
                  hover: bg-rose-500
  
  btn-ghost:      text-brand-700 px-3 py-2
                  hover: bg-brand-50 rounded-lg
  
  Minimum touch target: 44px height for primary actions.
```

### Inputs
```
  field:          bg-white border-line rounded-xl px-4 py-3 text-sm
                  focus: border-brand-500 ring-2 ring-brand-500/15
                  placeholder: slate-400
  
  select:         same as field + chevron-down icon right
  
  Label:          text-sm font-medium text-ink-800 mb-1.5
```

## 4. Layout Architecture

### Collapsible Sidebar (Desktop)
```
  Expanded:  w-72 (288px)
  Collapsed: w-20 (80px) — only icons, tooltip on hover
  Toggle:    ChevronLeft/ChevronRight icon button at bottom of sidebar
  Transition: width 300ms cubic-bezier(0.4, 0, 0.2, 1)
  State:     persisted in localStorage
```

### Sidebar Structure
```
  ┌─────────────────────────┐
  │  Logo + Brand           │  px-5 py-5 border-b
  │  "PayGuard"  subtitle   │
  ├─────────────────────────┤
  │                         │
  │  NAV GROUP: Ana Menü    │  Overline label + items
  │    ○ Özet (Dashboard)   │
  │    ○ Bayiler            │
  │                         │
  │  NAV GROUP: İşlemler    │  
  │    ○ Transfer           │
  │    ○ Onay Masası        │
  │    ○ Bakiye Yükle       │
  │                         │
  │  NAV GROUP: Yönetim     │
  │    ○ Risk Kuralları     │
  │    ○ Raporlar           │
  │                         │
  ├─────────────────────────┤
  │  User avatar + email    │  px-4 py-4 border-t
  │  Role badge             │
  │  [Çıkış] button         │
  │  [◀ Daralt] toggle      │
  └─────────────────────────┘
```

### Content Area
```
  Header bar:     Sticky top, h-16, border-b, breadcrumb + page title + actions
  Main padding:   px-6 py-6 lg:px-8 lg:py-8
  Max content:    max-w-7xl for forms, full-width for tables/dashboards
```

## 5. Premium UI Patterns

### KPI Stat Cards
```
  ┌──────────────────────────────┐
  │  Icon (bg-brand-50 p-2.5     │
  │  rounded-xl)                 │
  │                              │
  │  ₺ 14.280.500,00            │  font-display text-3xl tabular-nums
  │  Toplam Ağ Bakiyesi          │  text-sm text-slate-500
  │                              │
  │  ↑ 12.4%  Bu hafta          │  text-emerald-600 text-xs
  └──────────────────────────────┘
  
  Animate: count-up on mount (800ms), staggered entry (100ms between cards)
```

### Data Tables
```
  - Sticky header row with bg-slate-50/80 backdrop-blur
  - Alternating row tints (even: bg-white, odd: bg-slate-50/50) — optional
  - Row hover: bg-brand-50/40
  - Status badges: pill shape, semantic colors, dot indicator
  - Sortable columns: click header to sort, chevron indicator
  - Pagination: compact pill-style page numbers
  - Empty state: illustration + helpful text + CTA button
```

### Accordions (Collapsible Sections)
```
  - Used for: Risk rule groups, filter panels, whitelist sections, settings
  - Header: flex justify-between, font-medium, chevron rotates 180deg
  - Content: max-height transition 300ms + opacity fade
  - Border: bottom hairline, rounded-xl container
  - Open indicator: left accent bar (3px brand-700)
```

### Toast Notifications
```
  Position: top-right, stacked
  Variants: success (emerald), error (rose), warning (amber), info (sky)
  Structure: icon + message + dismiss X
  Auto-dismiss: 4s with progress bar
  Enter: slideInRight 300ms
  Exit: fadeOut 200ms
```

### Skeleton Loaders
```
  - Matching shape of real content (card skeleton, table row skeleton)
  - Animate: pulse shimmer, bg-slate-200 to bg-slate-100
  - Duration: show after 300ms delay (avoid flash for fast loads)
```

### Modal / Dialog
```
  - Backdrop: bg-ink-950/50 backdrop-blur-sm
  - Panel: bg-white rounded-2xl shadow-elevated max-w-lg
  - Header: px-6 py-5 border-b, title + close X
  - Body: px-6 py-5
  - Footer: px-6 py-4 border-t, flex justify-end gap-3
  - Enter: scale(0.95) opacity-0 → scale(1) opacity-1, 200ms
```

## 6. Motion & Micro-Interactions

### Timing Tokens
```
  --duration-fast:    150ms
  --duration-normal:  200ms  
  --duration-slow:    300ms
  --duration-enter:   400ms
  --easing-standard:  cubic-bezier(0.4, 0, 0.2, 1)
  --easing-decelerate: cubic-bezier(0, 0, 0.2, 1)
  --easing-spring:    cubic-bezier(0.34, 1.56, 0.64, 1)
```

### Applied Animations
```
  Page enter:     fadeIn + translateY(8px→0), 400ms stagger children
  Card hover:     translateY(-1px) + shadow-elevated, 200ms
  Button press:   scale(0.97), 100ms
  Count-up:       KPI numbers animate from 0, 800ms
  Sidebar toggle: width transition 300ms
  Accordion:      max-height + opacity, 300ms
  Row highlight:  bg flash emerald-50 → transparent, 1200ms (after action)
  Badge pulse:    scale pulse on pending count change
```

### Reduced Motion
```
  @media (prefers-reduced-motion: reduce) {
    All transitions: duration 0ms
    Count-up: instant
    Page enter: instant
  }
```

## 7. Realistic Seed Data

### Company
```
  MegaGross Perakende A.Ş. (MEGA)
  Vergi No: 1234567890 | Vergi Dairesi: Beyoğlu
```

### Dealers (sample names)
```
  BAYI-001  Kadıköy Merkez Şube       İstanbul / Anadolu    ₺ 2.450.800,00
  BAYI-002  Ankara Kızılay Şube        Ankara / İç Anadolu   ₺ 1.890.350,00
  BAYI-003  İzmir Alsancak Şube        İzmir / Ege           ₺ 1.245.600,00
  BAYI-004  Bursa Osmangazi Şube       Bursa / Marmara       ₺    876.200,00
  BAYI-005  Antalya Lara Şube          Antalya / Akdeniz     ₺    654.100,00
  ...
```

### Transactions
```
  #TRF-2024-00847  B2B_TRANSFER    ₺ 125.000,00  SUCCESS          14:32
  #TRF-2024-00846  TOPUP           ₺  45.000,00  SUCCESS          13:58
  #TRF-2024-00845  B2B_TRANSFER    ₺  72.500,00  PENDING_APPROVAL 13:45
  #TRF-2024-00844  B2B_TRANSFER    ₺ 230.000,00  RISK_REJECTED    12:20
  ...
```

## 8. Page-Specific Design Notes

### Dashboard (P03)
- 4 KPI cards in bento grid (1 featured spanning 2 cols on xl)
- Animated count-up numbers
- Sparkline or mini area chart in featured card
- Recent transactions table with status badges
- Quick action buttons section

### Dealers (P05)
- Master-detail layout: table left, detail panel right (or accordion expand)
- Search + filter bar with chips
- Wallet status indicators (green dot / red dot / amber dot)
- Whitelist as nested accordion within dealer detail

### Transfer (P07)
- Step indicator (optional for complex flows)
- Source wallet info card (non-editable, shows balance)
- Amount input with live currency formatting
- Dynamic maker-checker threshold warning (amber alert)
- Confirmation modal before submit

### Reports (P10/P12)
- Tab interface for sections (Transactions / Audit / Reconciliation)
- Advanced filter accordion
- Export buttons (PDF / Excel) in header
- Reconciliation result as status cards (green ✓ / red ✗)

## 9. Anti-Patterns to Avoid

- ❌ Generic grey sidebars without brand color
- ❌ Stock blue/violet accents
- ❌ Multiple solid primary CTAs per section
- ❌ Text smaller than 14px for body/table content
- ❌ Faint grey walls between sections
- ❌ Empty tables with just "No data" text (use illustrated empty states)
- ❌ Bare "Loading..." text (use skeleton loaders)
- ❌ Rainbow gradient buttons
- ❌ All-border cards without depth (use shadows)
- ❌ Emoji as icons

## 10. Accessibility & i18n

- All interactive elements: 44px minimum touch target
- Focus rings: 2px brand-500 offset-2
- Color contrast: 4.5:1 body text, 3:1 large text/UI
- Language: `lang="tr"` on html, careful with uppercase İ/I
- Numbers: `Intl.NumberFormat('tr-TR')` for currency
- Dates: `Intl.DateTimeFormat('tr-TR')` 
- Use `tabular-nums` for all numeric displays
