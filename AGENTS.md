## Project Overview

ans-datetimepicker is a zero-dependency Vanilla JS date, time, date-time, and date-range picker with keyboard input masks, button-driven navigation, Bootstrap 5 theme compatibility (~7.4 KB JS + ~1.3 KB CSS gzipped), and optional tree-shakeable wrappers for React, Vue 3, and Blazor.

## Repository Structure

• src/index.js: Main AnsDateTimePicker class, input masking, date/time parsing, grid rendering, validation pipeline, and MutationObserver auto-initialization (exported strictly via export default).
• src/locales.js: Built-in en and ru locale dictionaries (including holidays and working weekends) and the registerLocale / resolveLocale registry.
• src/style.scss: Popup styles built on --ans-dtp-* CSS custom properties with fallbacks to Bootstrap 5 tokens (--bs-*).
• src/wrappers/react/index.js & index.d.ts: React wrapper component (<AnsDatePicker />) and hook (useAnsDateTimePicker) exported via ans-datetimepicker/react.
• src/wrappers/vue/index.js & index.d.ts: Vue 3 wrapper component (AnsDatePicker) with v-model support exported via ans-datetimepicker/vue.
• src/wrappers/blazor/ans-datetimepicker-blazor.js, .d.ts & AnsDatePicker.razor: Blazor JS interop module (exported via ans-datetimepicker/blazor) and InputBase<string> Razor component template.
• types/index.d.ts: Public TypeScript definitions for the core library.
• index.html: Interactive demo playground used for local development and GitHub Pages.

## Build & Dev Commands

• npm run dev: Start local Vite dev server with index.html.
• npm run build: Build core library bundles (dist/ans-datetimepicker.js, dist/ans-datetimepicker.umd.cjs, dist/ans-datetimepicker.min.css) and framework wrapper ES modules (dist/react.js, dist/vue.js, dist/blazor.js) via --mode wrappers.
• npm run build:demo: Build static demo site into dist-demo/ for GitHub Pages.
• npm test: Run Vitest unit and DOM test suite (tests/*.test.js).

## Architectural Constraints

• Zero runtime dependencies: Never add packages to dependencies in package.json. Framework wrappers must keep react and vue as optional peerDependencies and externalized in Vite.
• No native <select> elements: Month, year, hour, and minute selection must use button grids exclusively.
• Strict 24-hour time format: Do not add AM/PM support.
• Default export only in src/index.js: Do not mix named and default exports so UMD <script> consumers can use window.AnsDateTimePicker directly.
• Keep types and docs synced: Any new option, attribute, or public method must be reflected in types/index.d.ts, wrapper .d.ts files, README.md, README.ru.md, and llms.txt.
