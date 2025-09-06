# Project setup (cleaned & corrected)

This file describes a recommended, working setup for a Vite + React project using Tailwind CSS and shadcn/ui. Run commands from: `C:\Users\ACER\Desktop\Dashboard`

## 1) Create the project
```powershell
# interactive: choose react + javascript or react + typescript
npm create vite@latest
cd <your-project-folder>
npm install
```

## 2) Install Tailwind and helper packages
```powershell
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
# optional animation plugin
npm install tailwindcss-animate
```

## 3) Base Tailwind CSS file
Create `src/index.css` and include Tailwind layers and your custom base rules:

```css
/* filepath: src/index.css */
/* Tailwind base / components / utilities */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom base layer and CSS variables */
@layer base {
  :root {
    --radius: 0.625rem;
    --radius-sm: calc(var(--radius) - 4px);
    --radius-md: calc(var(--radius) - 2px);
    --radius-lg: var(--radius);

    --background: oklch(1 0 0);
    --foreground: oklch(0.129 0.042 264.695);
    --sidebar-ring: oklch(0.704 0.04 256.788);
  }

  .dark {
    --background: oklch(0.129 0.042 264.695);
    --foreground: oklch(0.984 0.003 247.858);
  }

  body {
    @apply bg-[var(--background)] text-[var(--foreground)];
  }
}
```

Notes:
- Use `@tailwind base/components/utilities` (not `@import "tailwindcss";`).
- Add any Tailwind utilities or custom CSS in `@layer` blocks.

## 4) Vite config
Example `vite.config.js` using React and the Tailwind Vite plugin (optional):

```js
// filepath: vite.config.js
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

If you prefer TypeScript: name it `vite.config.ts` and adjust imports.

## 5) jsconfig / tsconfig
If you want `@/` alias in VS Code:

```json
// filepath: jsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

## 6) Tailwind config
Update `tailwind.config.cjs`:

```js
// filepath: tailwind.config.cjs
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: { extend: {} },
  plugins: [require('tailwindcss-animate')],
};
```

## 7) shadcn/ui
Install and initialize shadcn tooling:

```powershell
# optional helper types for editor
npm install -D @types/node

# run shadcn initializer (follow prompts)
npx shadcn@latest init
```

This adds the shadcn component templates and wiring into your project.

## 8) Excel parsing & chart libs (suggested)
Install SheetJS for Excel parsing and a chart library:

```powershell
npm install xlsx
# choose a chart library:
npm install chart.js react-chartjs-2
# or
npm install apexcharts react-apexcharts
```

## 9) Run dev server
```powershell
npm run dev
# build
npm run build
```

## Tips & reminders
- Keep parsing/client logic in React state (or a small store). Uploaded files are parsed in memory by default.
- For large datasets use virtualization (react-virtual) or server-side processing.
- All CSS customizations are done in `src/index.css` and `tailwind.config.cjs`.
- When adding shadcn components, follow their README to wire in the component exports and theme tokens.

If you want, I can create the actual files (vite.config.js, src/index.css, tailwind.config.cjs, jsconfig.json) in your project now.<!-- filepath: c:\Users\ACER\Desktop\Dashboard\setup.md -->
# Project setup (cleaned & corrected)

This file describes a recommended, working setup for a Vite + React project using Tailwind CSS and shadcn/ui. Run commands from: `C:\Users\ACER\Desktop\Dashboard`

## 1) Create the project
```powershell
# interactive: choose react + javascript or react + typescript
npm create vite@latest
cd <your-project-folder>
npm install
```

## 2) Install Tailwind and helper packages
```powershell
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
# optional animation plugin
npm install tailwindcss-animate
```

## 3) Base Tailwind CSS file
Create `src/index.css` and include Tailwind layers and your custom base rules:

```css
/* filepath: src/index.css */
/* Tailwind base / components / utilities */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom base layer and CSS variables */
@layer base {
  :root {
    --radius: 0.625rem;
    --radius-sm: calc(var(--radius) - 4px);
    --radius-md: calc(var(--radius) - 2px);
    --radius-lg: var(--radius);

    --background: oklch(1 0 0);
    --foreground: oklch(0.129 0.042 264.695);
    --sidebar-ring: oklch(0.704 0.04 256.788);
  }

  .dark {
    --background: oklch(0.129 0.042 264.695);
    --foreground: oklch(0.984 0.003 247.858);
  }

  body {
    @apply bg-[var(--background)] text-[var(--foreground)];
  }
}
```

Notes:
- Use `@tailwind base/components/utilities` (not `@import "tailwindcss";`).
- Add any Tailwind utilities or custom CSS in `@layer` blocks.

## 4) Vite config
Example `vite.config.js` using React and the Tailwind Vite plugin (optional):

```js
// filepath: vite.config.js
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

If you prefer TypeScript: name it `vite.config.ts` and adjust imports.

## 5) jsconfig / tsconfig
If you want `@/` alias in VS Code:

```json
// filepath: jsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

## 6) Tailwind config
Update `tailwind.config.cjs`:

```js
// filepath: tailwind.config.cjs
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: { extend: {} },
  plugins: [require('tailwindcss-animate')],
};
```

## 7) shadcn/ui
Install and initialize shadcn tooling:

```powershell
# optional helper types for editor
npm install -D @types/node

# run shadcn initializer (follow prompts)
npx shadcn@latest init
```

This adds the shadcn component templates and wiring into your project.

## 8) Excel parsing & chart libs (suggested)
Install SheetJS for Excel parsing and a chart library:

```powershell
npm install xlsx
# choose a chart library:
npm install chart.js react-chartjs-2
# or
npm install apexcharts react-apexcharts
```

## 9) Run dev server
```powershell
npm run dev
# build
npm run build
```

## Tips & reminders
- Keep parsing/client logic in React state (or a small store). Uploaded files are parsed in memory by default.
- For large datasets use virtualization (react-virtual) or server-side processing.
- All CSS customizations are done in `src/index.css` and `tailwind.config.cjs`.
- When adding shadcn components, follow their README to wire in the component exports and theme tokens.

If you want, I can create the actual files (vite.config.js, src/index.css, tailwind.config.cjs, jsconfig.json) in your project