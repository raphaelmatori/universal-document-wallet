# UI & Layout Standards

## 📐 Safe Area & Header Standards (Critical for Android/iOS)

To ensure a seamless, premium feel and avoid content overlapping with system status bars or camera cutouts (especially on Android), follow these strict layout rules for all new pages or modals.

### 1. Global Header Spacing
We utilize a standardized top padding for all headers to account for safe areas and provide a consistent "floating" glass aesthetic.

- **Rule**: All page headers must use the calculated top padding defined in `global.scss`.
- **CSS Variable**: `calc(var(--safe-area-top) + 40px)`
- **Class**: `.header-safe-area` (applied automatically within `app-page-header`).

### 2. Page Container Reset
Because the header handles its own top spacing/margin, the main content container of the page **MUST NOT** add extra top padding. This prevents "double padding" and awkward gaps.

**Correct Layout Pattern (SCSS):**
```scss
// GOOD: Delegate top spacing to the header
.page-container {
    padding: 0 var(--spacing-md) var(--spacing-xl);
    position: relative;
    z-index: 1;
}
```

**Incorrect Layout Pattern:**
```scss
// BAD: Adds unnecessary space on top of the header's space
.page-container {
    padding: var(--spacing-lg) var(--spacing-md); // Don't do this for top padding
}
```

### 3. Usage of `app-page-header`
Always use the shared component for consistency.

```html
<app-page-header 
    [title]="'PAGE.TITLE' | translate" 
    [backLink]="'/dashboard'"
    [animate]="true">
    
    <!-- Optional: Action Buttons -->
    <ion-button actions fill="clear" class="header-btn">
        <ion-icon name="add"></ion-icon>
    </ion-button>
</app-page-header>
```

---

## ✨ Animation Standards

Refer to `ANIMATION_STANDARDS.md` in the root directory for usage of:
- `.animate-fade-up` (Entrance animations)
- `.stagger-list` / `.stagger-item` (Sequential list loading)
- `var(--transition-bounce)` (Interactive element feedback)

---

## 🎨 Component Standards

### Glassmorphism
- Use `.glass-card` for standard containers.
- Use `.glass-card-strong` for elements requiring higher contrast or emphasis.
- **Transparent Lists**: For scrolling lists of chips (like filters) or items (like agenda entries), prefer transparent backgrounds (`background: transparent !important`) to avoid "boxing" effects.

### Buttons & Interactions
- **Primary Buttons**: Use `.btn-primary` with `ion-button`. It supports the gradient background via CSS variables.
- **Inputs**: Use `.glass-input` or standard `ion-input` wrapped in `.field-wrap.glass-card`.
