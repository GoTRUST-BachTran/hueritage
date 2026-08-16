# HaBaNa Design Tokens

## Color Palette

### Primary Colors

```typescript
const colors = {
  // Brand — Warm, nurturing tones
  primary: {
    50: '#FFF5F5',
    100: '#FFE3E3',
    200: '#FFC9C9',
    300: '#FFA8A8',
    400: '#FF8787',
    500: '#FF6B6B',    // Primary brand color
    600: '#FA5252',
    700: '#F03E3E',
    800: '#E03131',
    900: '#C92A2A',
  },

  // Secondary — Soft teal
  secondary: {
    50: '#E6FCF5',
    100: '#C3FAE8',
    200: '#96F2D7',
    300: '#63E6BE',
    400: '#38D9A9',
    500: '#20C997',    // Secondary accent
    600: '#12B886',
    700: '#0CA678',
    800: '#099268',
    900: '#087F5B',
  },

  // Accent — Warm yellow
  accent: {
    50: '#FFF9DB',
    100: '#FFF3BF',
    200: '#FFEC99',
    300: '#FFE066',
    400: '#FFD43B',
    500: '#FCC419',    // Accent/highlight
    600: '#FAB005',
    700: '#F59F00',
    800: '#F08C00',
    900: '#E67700',
  },

  // Background
  bg: {
    primary: '#FFF8F0',      // Warm cream — main bg
    secondary: '#FFFFFF',     // Cards
    tertiary: '#F8F9FA',     // Subtle sections
  },

  // Text
  text: {
    primary: '#212529',      // Main text
    secondary: '#495057',    // Secondary text
    muted: '#ADB5BD',        // Placeholder, hints
    inverse: '#FFFFFF',      // On dark bg
  },

  // Status
  status: {
    success: '#51CF66',
    warning: '#FF922B',
    error: '#FF6B6B',
    info: '#339AF0',
  },
};
```

### Dark Mode

```typescript
const darkColors = {
  bg: {
    primary: '#1A1A2E',
    secondary: '#16213E',
    tertiary: '#0F3460',
  },
  text: {
    primary: '#E8E8E8',
    secondary: '#B0B0B0',
    muted: '#666666',
    inverse: '#1A1A2E',
  },
};
```

---

## Spacing

```typescript
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
};
```

## Border Radius

```typescript
const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,    // Circular
  card: 16,      // Standard card
  button: 12,    // Button
  input: 12,     // Input field
  avatar: 9999,  // Always circular
};
```

## Typography

```typescript
const typography = {
  fonts: {
    sans: 'Inter',           // Body text
    heading: 'Nunito',       // Headings
    mono: 'JetBrainsMono',   // Code/data
  },
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 28,
    '3xl': 34,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
};
```

## Shadows (iOS)

```typescript
const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
};
```

## Animation Durations

```typescript
const durations = {
  fast: 150,       // Button press, toggle
  normal: 250,     // Page transition, modal
  slow: 400,       // Complex animation
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
};
```

## Haptic Feedback Map

```typescript
const haptics = {
  buttonPress: 'Light',
  tabSwitch: 'Selection',
  success: 'Success',
  error: 'Error',
  longPress: 'Medium',
  delete: 'Heavy',
};
```
