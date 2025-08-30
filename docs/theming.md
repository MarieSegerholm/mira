# FokusNu Theming System Documentation

## Overview

FokusNu uses a **single-token theming system** designed for ADHD-friendly accessibility. The system provides two modes:
- **Normal Mode**: WCAG AA compliant (4.5:1 contrast minimum)
- **Calm Mode**: ADHD-optimized with softer colors and accessibility compensations

## 🎨 Design Tokens

### Core Token System

All theming is controlled through CSS custom properties (tokens) defined in `client/src/index.css`:

```css
/* Normal Mode (WCAG AA compliant) */
:root {
  --bg: #FFFFFF;           /* Main background */
  --card: #FFFFFF;         /* Card/surface background */
  --text: #0F172A;         /* Primary text (17.85:1 contrast) */
  --muted-text: #475569;   /* Secondary text (7.58:1 contrast) */
  --primary: #0C7A74;      /* Primary buttons (5.18:1 contrast) */
  --primary-hover: #0A5F5B; /* Primary button hover state */
  --accent: #6D28D9;       /* Accent color (7.10:1 contrast) */
  --grad-1: #ec4899;       /* Gradient start */
  --grad-2: #8b5cf6;       /* Gradient end */
}

/* Calm Mode (ADHD-adapted) */
html.theme-calm {
  --bg: #F8FAFC;           /* Softer background */
  --card: #FFFFFF;         /* Clean card surface */
  --text: #1E293B;         /* Softer text */
  --muted-text: #64748B;   /* Gentle secondary text */
  --primary: #5EEAD4;      /* Soft teal primary */
  --primary-hover: #2DD4BF; /* Teal hover */
  --accent: #A78BFA;       /* Gentle purple accent */
  --grad-1: #fbcfe8;       /* Pastel gradient start */
  --grad-2: #ddd6fe;       /* Pastel gradient end */
}
```

## ✅ Usage Guidelines

### DO: Use CSS Tokens

```css
/* ✅ CORRECT: Use tokens */
.my-component {
  background: var(--bg);
  color: var(--text);
  border: 1px solid var(--muted-text);
}

.primary-button {
  background: var(--primary);
  color: var(--text);
}

.accent-link {
  color: var(--accent);
}
```

```tsx
// ✅ CORRECT: Use token classes in components
<div className="bg-[var(--card)] text-[var(--text)]">
  Content
</div>

<button className="btn-primary text-white">
  Primary Action
</button>
```

### DON'T: Use Hard-coded Colors

```css
/* ❌ WRONG: Hard-coded colors */
.my-component {
  background: #ffffff;     /* Never use */
  background: white;       /* Never use */
  color: #000000;         /* Never use */
  background: bg-white;    /* Never use */
}
```

```tsx
// ❌ WRONG: Hard-coded Tailwind colors
<div className="bg-white text-black">     {/* Never use */}
<div className="bg-gray-100">            {/* Never use */}
<div style={{color: '#ffffff'}}>         {/* Never use */}
```

### DON'T: Use Other Theme Systems

```css
/* ❌ WRONG: Dark mode classes */
.dark .my-component {     /* Never use */}
[data-theme="dark"] {     /* Never use */}

/* ❌ WRONG: DaisyUI themes */
[data-theme="light"] {    /* Never use */}
```

## 🎯 Token Classes

### Pre-defined Classes

```css
/* Base token usage */
.card { background: var(--card); color: var(--text); }
.btn-primary { background: var(--primary); color: var(--text); }
.btn-primary:hover { background: var(--primary-hover); }
.text-muted { color: var(--muted-text); }
.hero-gradient { background: linear-gradient(90deg, var(--grad-1), var(--grad-2)); }
```

### Custom Token Usage

```tsx
// Use CSS variables directly in Tailwind
<div className="bg-[var(--primary)] text-[var(--text)]">
<div className="border-[var(--muted-text)]">
<div className="text-[var(--accent)]">
```

## 🔍 Accessibility Requirements

### Normal Mode (WCAG AA)

All colors must meet **4.5:1 contrast ratio minimum**:

- ✅ Body text: `#0F172A` on `#FFFFFF` = **17.85:1**
- ✅ Primary button: `#FFFFFF` on `#0C7A74` = **5.18:1**
- ✅ Accent links: `#6D28D9` on `#FFFFFF` = **7.10:1**
- ✅ Muted text: `#475569` on `#FFFFFF` = **7.58:1**

### Calm Mode (ADHD-Optimized)

Softer colors allowed **if compensated** with:

#### 1. **Enhanced Touch Targets**
```css
html.theme-calm button,
html.theme-calm [role="button"] {
  min-height: 44px;
  min-width: 44px;
}
```

#### 2. **Icon + Text Pairings**
```css
html.theme-calm .accent-text::before {
  content: "🎯 ";
  margin-right: 0.25rem;
}
```

#### 3. **Visual Separation**
```css
html.theme-calm .card {
  box-shadow: 0 1px 6px rgba(2,8,23,.06);
  border: 1px solid rgba(2,8,23,.06);
}
```

## 🚀 Extending the Theme System

### Adding New Tokens

1. **Define in both modes** (`client/src/index.css`):

```css
:root {
  --new-token: #your-normal-color;
}

html.theme-calm {
  --new-token: #your-calm-color;
}
```

2. **Create utility class** (optional):

```css
.my-new-class {
  color: var(--new-token);
}
```

3. **Use in components**:

```tsx
<div className="text-[var(--new-token)]">
```

### Adding New Semantic Colors

For states like success, warning, error:

```css
:root {
  --success-bg: #DCFCE7;
  --success-text: #166534;
  --warning-bg: #FEF3C7;
  --warning-text: #92400E;
  --error-bg: #FEE2E2;
  --error-text: #991B1B;
}

html.theme-calm {
  --success-bg: #F0FDF4;
  --success-text: #15803D;
  /* ... softer variants */
}
```

## 🔧 Implementation Details

### Theme Toggle

Theme switching is handled via HTML class:

```typescript
// Apply calm mode
document.documentElement.classList.add('theme-calm');

// Apply normal mode  
document.documentElement.classList.remove('theme-calm');
```

### Pre-hydration Script

Prevents theme flicker in `client/index.html`:

```html
<script>
  const calm = localStorage.getItem('theme-calm') === '1';
  if (calm) document.documentElement.classList.add('theme-calm');
</script>
```

### Reduced Motion Support

```css
@media (prefers-reduced-motion: reduce) {
  html.theme-calm * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## 📋 Migration Checklist

When updating components:

- [ ] Replace `bg-white`, `#fff`, `white` with `var(--bg)` or `var(--card)`
- [ ] Replace `text-black`, `#000`, `black` with `var(--text)`
- [ ] Replace hard-coded colors with appropriate tokens
- [ ] Remove `.dark` mode classes
- [ ] Remove `data-theme` attributes
- [ ] Test in both Normal and Calm modes
- [ ] Verify WCAG AA compliance in Normal mode
- [ ] Add accessibility compensations in Calm mode if needed

## 🎨 Color Reference

### Normal Mode Colors
- Background: `#FFFFFF` (Pure white)
- Text: `#0F172A` (Near black)
- Primary: `#0C7A74` (Teal)
- Accent: `#6D28D9` (Purple)

### Calm Mode Colors  
- Background: `#F8FAFC` (Soft blue-gray)
- Text: `#1E293B` (Warm dark gray)
- Primary: `#5EEAD4` (Soft teal)
- Accent: `#A78BFA` (Gentle purple)

## ⚠️ Important Notes

1. **Never bypass the token system** - even for "just this component"
2. **Always test both modes** during development
3. **Calm mode compensations are required** when using softer colors
4. **Normal mode must always pass WCAG AA** (no exceptions)
5. **Use semantic naming** for new tokens (purpose, not color)

---

For questions or additions to this system, consult the existing implementation in `client/src/index.css` and follow the established patterns.