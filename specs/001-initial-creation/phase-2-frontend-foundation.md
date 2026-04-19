# Phase 2 — Frontend Foundation

> **Spec:** 001-initial-creation / Phase 2
> **Status:** Draft
> **Depends on:** Phase 1 (monorepo structure exists)

## Goal

Set up the React + TypeScript frontend with Vite, configure ShadCN UI and Tailwind CSS, establish the Bulletproof React folder structure, and configure developer tooling (ESLint, Prettier, path aliases).

---

## Initialization

Create the frontend using Vite's React + TypeScript template, then customize:

```bash
cd frontend/
pnpm create vite . --template react-ts
pnpm install
```

This gives us a working React + TypeScript + Vite application that we then restructure and extend.

---

## Bulletproof React Folder Structure

The [Bulletproof React](https://github.com/alan2207/bulletproof-react) architecture organizes code by **feature** rather than by technical role. This keeps related code colocated and makes it easy to understand, modify, and delete features as complete units.

```
frontend/
├── public/                    # Static assets served as-is
├── src/
│   ├── app/                   # Application shell
│   │   ├── App.tsx            # Root component (providers + router)
│   │   ├── providers/         # Context providers (theme, auth, query client)
│   │   │   └── AppProvider.tsx
│   │   └── routes/            # Route definitions
│   │       ├── index.tsx      # Route tree
│   │       └── not-found.tsx  # 404 page
│   │
│   ├── components/            # Shared UI components
│   │   ├── ui/                # ShadCN UI components (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── ...
│   │   ├── Layout/            # Layout components
│   │   │   ├── MainLayout.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   └── Map/               # Shared map components (if multiple features use maps)
│   │       └── BaseMap.tsx
│   │
│   ├── config/                # Application configuration
│   │   ├── env.ts             # Environment variable validation & access
│   │   └── constants.ts       # App-wide constants
│   │
│   ├── features/              # Feature modules (the heart of the app)
│   │   ├── courses/           # Example: golf courses feature
│   │   │   ├── api/           # API calls for this feature
│   │   │   │   ├── getCourses.ts
│   │   │   │   └── getCourseById.ts
│   │   │   ├── components/    # Components scoped to this feature
│   │   │   │   ├── CourseCard.tsx
│   │   │   │   ├── CourseList.tsx
│   │   │   │   └── CourseDetail.tsx
│   │   │   ├── hooks/         # Hooks scoped to this feature
│   │   │   │   └── useCourses.ts
│   │   │   ├── types/         # Types scoped to this feature
│   │   │   │   └── index.ts
│   │   │   └── index.ts       # Public API of this feature module
│   │   └── dashboard/
│   │       ├── api/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── types/
│   │       └── index.ts
│   │
│   ├── hooks/                 # Shared hooks (used across features)
│   │   ├── useDebounce.ts
│   │   └── useMediaQuery.ts
│   │
│   ├── lib/                   # Configured library instances
│   │   ├── api-client.ts      # Axios/fetch wrapper with base URL, interceptors
│   │   └── react-query.ts     # TanStack Query client configuration
│   │
│   ├── stores/                # Global state management (Zustand or similar)
│   │   └── auth.ts            # Auth state (if not using React Query for this)
│   │
│   ├── types/                 # Shared TypeScript types
│   │   ├── api.ts             # API response/request types
│   │   └── index.ts
│   │
│   ├── utils/                 # Pure utility functions
│   │   ├── format.ts          # Formatting helpers
│   │   └── geo.ts             # Geographic calculations
│   │
│   ├── main.tsx               # Entry point (renders App)
│   └── index.css              # Global styles / Tailwind directives
│
├── components.json            # ShadCN UI configuration
├── tailwind.config.ts         # Tailwind CSS configuration
├── postcss.config.js          # PostCSS configuration (required by Tailwind)
├── tsconfig.json              # TypeScript configuration
├── tsconfig.app.json          # App-specific TS config
├── tsconfig.node.json         # Node/Vite TS config
├── vite.config.ts             # Vite configuration
├── eslint.config.js           # ESLint flat config
├── .prettierrc                # Prettier configuration
├── index.html                 # HTML entry point
├── package.json
├── pnpm-lock.yaml
└── Dockerfile                 # Dev container (Phase 5)
```

### Key Principles

**Feature modules are self-contained.** Each feature in `src/features/` owns its API calls, components, hooks, and types. A feature should be deletable by removing its folder and its route — nothing else should break.

**The `index.ts` barrel file controls the public API.** Only export what other features need. Internal components stay internal.

```typescript
// src/features/courses/index.ts
export { CourseList } from "./components/CourseList";
export { CourseCard } from "./components/CourseCard";
export { useCourses } from "./hooks/useCourses";
export type { Course, CourseFilters } from "./types";
```

**`src/components/` is for truly shared components.** If a component is only used in one feature, it belongs in that feature's `components/` directory. Promote to shared only when a second feature needs it.

**`src/components/ui/` is ShadCN's territory.** These files are generated by the ShadCN CLI and may be customized, but should not contain application-specific logic.

---

## ShadCN UI Integration

[ShadCN UI](https://ui.shadcn.com/) is a collection of reusable components built on Radix UI primitives and styled with Tailwind CSS. Unlike a traditional component library, ShadCN copies component source code into your project — you own and can customize every component.

### Setup

```bash
pnpm add -D tailwindcss @tailwindcss/vite
pnpm dlx shadcn@latest init
```

During `shadcn init`, select:

- **Style:** Default
- **Base color:** Slate (or project preference)
- **CSS variables for colors:** Yes

This creates:

- `components.json` — ShadCN configuration pointing to `src/components/ui/`
- Updates `tailwind.config.ts` with ShadCN's theme extensions
- Creates `src/lib/utils.ts` with the `cn()` classname merge utility

### Adding Components

```bash
pnpm dlx shadcn@latest add button card input
```

Components appear in `src/components/ui/` and can be imported directly:

```typescript
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
```

### Tailwind CSS Configuration

```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ShadCN CSS variable-based colors are auto-configured
        // Add project-specific colors here
        fairway: {
          50: "#f0fdf4",
          100: "#dcfce7",
          // ... green palette for golf theme
          600: "#16a34a",
          900: "#14532d",
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

---

## Path Aliases

Configure `@/` to map to `src/` for clean imports:

### `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### `vite.config.ts`

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0", // Required for Docker
    port: 5173,
  },
});
```

This enables imports like:

```typescript
import { Button } from "@/components/ui/button";
import { useCourses } from "@/features/courses";
import { apiClient } from "@/lib/api-client";
```

---

## ESLint Configuration

Using ESLint flat config (`eslint.config.js`):

```javascript
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
);
```

### Prettier Configuration

```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

The `prettier-plugin-tailwindcss` plugin automatically sorts Tailwind classes in a consistent order.

### Package Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css,json}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,css,json}\"",
    "test": "vitest",
    "test:ci": "vitest run --coverage"
  }
}
```

---

## Key Dependencies

### Runtime

| Package                 | Purpose                                     |
| ----------------------- | ------------------------------------------- |
| `react`, `react-dom`    | UI framework                                |
| `react-router-dom`      | Client-side routing                         |
| `@tanstack/react-query` | Server state management, caching            |
| `axios`                 | HTTP client (or use native `fetch` wrapper) |
| `zustand`               | Lightweight global state (auth, UI state)   |

### Dev / Build

| Package                       | Purpose                                 |
| ----------------------------- | --------------------------------------- |
| `typescript`                  | Type checking                           |
| `vite`                        | Build tool and dev server               |
| `@vitejs/plugin-react`        | React support for Vite                  |
| `tailwindcss`                 | Utility-first CSS                       |
| `@tailwindcss/vite`           | Tailwind Vite plugin                    |
| `tailwindcss-animate`         | Animation utilities (ShadCN dependency) |
| `eslint`                      | Linting                                 |
| `prettier`                    | Formatting                              |
| `prettier-plugin-tailwindcss` | Tailwind class sorting                  |
| `vitest`                      | Test runner (Vite-native)               |
| `@testing-library/react`      | Component testing utilities             |
| `jsdom`                       | DOM environment for tests               |

---

## Testing Setup

Vitest is used because it shares Vite's config and transform pipeline — no separate Babel/Jest configuration needed.

### `vitest.config.ts` (or in `vite.config.ts`)

```typescript
/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: true,
  },
});
```

### Test Setup File

```typescript
// src/test/setup.ts
import "@testing-library/jest-dom";
```

### Test File Convention

Tests live next to the code they test:

```
src/features/courses/components/
├── CourseCard.tsx
└── CourseCard.test.tsx
```

---

## Implementation Checklist

- [ ] Scaffold Vite + React + TypeScript project in `frontend/`
- [ ] Restructure into Bulletproof React folder layout
- [ ] Install and configure Tailwind CSS
- [ ] Initialize ShadCN UI and add initial components (button, card, input)
- [ ] Configure path aliases (`@/` → `src/`) in both TypeScript and Vite configs
- [ ] Set up ESLint flat config with TypeScript and React rules
- [ ] Set up Prettier with Tailwind plugin
- [ ] Install and configure Vitest with React Testing Library
- [ ] Create `src/app/App.tsx` with basic provider setup
- [ ] Create `src/lib/api-client.ts` placeholder
- [ ] Create `src/config/env.ts` for environment variable access
- [ ] Verify `pnpm dev` starts the dev server successfully
- [ ] Verify `pnpm lint` and `pnpm build` pass cleanly
- [ ] Write one smoke test to verify the test pipeline works
