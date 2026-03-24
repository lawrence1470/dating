# CLAUDE.md

## Project Overview

This is a cross-platform mobile dating app built with Expo and React Native. It targets iOS, Android, and web.

## Tech Stack

- **Framework**: Expo ~54.0.33 with React Native 0.81.5
- **Language**: TypeScript (strict mode)
- **Routing**: Expo Router (file-based routing)
- **Navigation**: React Navigation (bottom tabs)
- **Styling**: StyleSheet.create(), light/dark theme support
- **Animations**: React Native Reanimated + Gesture Handler

## Commands

```bash
npm start          # Start Expo dev server
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
npm run web        # Run in browser
npm run lint       # Run ESLint
```

## Project Structure

- `app/` - File-based routes (Expo Router)
  - `(tabs)/` - Tab navigation group
  - `_layout.tsx` - Layout files define navigation structure
- `components/` - Reusable components
  - `ui/` - UI primitives (collapsible, icons)
  - `themed-text.tsx`, `themed-view.tsx` - Theme-aware wrappers
- `hooks/` - Custom React hooks (color scheme, theme colors)
- `constants/theme.ts` - Color palette and font definitions
- `assets/images/` - App icons, splash screens

## Conventions

- Use `@/` path alias for imports from project root
- Platform-specific files use `.ios.ts` / `.web.ts` suffixes
- Components use functional style with TypeScript props
- Styles use `StyleSheet.create()` at bottom of file
- Theming via `useThemeColor()` hook and `ThemedText`/`ThemedView` components
- Icons: `IconSymbol` component wraps SF Symbols (iOS) with Material Icons fallback

## No Local Server Needed

Don't need to rerun localhost for testing changes.
