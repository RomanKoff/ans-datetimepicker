## Project Overview

ans-datetimepicker is a zero-dependency Vanilla JS date, time, date-time, and date-range picker with keyboard input masks, button-driven navigation, and Bootstrap 5 theme compatibility (~7.4 KB JS + ~1.3 KB CSS gzipped).

## Repository Structure

• src/index.js: Main AnsDateTimePicker class, input masking, date/time parsing, grid rendering, validation pipeline, and MutationObserver auto-initialization (exported strictly via export default).
• src/locales.js: Built-in en and ru locale dictionaries (including holidays and working weekends) and the registerLocale / resolveLocale registry.
• src/style.scss: Popup styles built on --ans-dtp-* CSS custom properties with fallbacks to Bootstrap 5 tokens (--bs-*).
• types/index.d.ts: Public TypeScript definitions.
• index.html: Interactive demo playground used for local development and GitHub Pages.

## Build & Dev Commands

• npm run dev: Start local Vite dev server with index.html.
• npm run build: Build library bundles (dist/ans-datetimepicker.js, dist/ans-datetimepicker.umd.cjs, dist/ans-datetimepicker.min.css).
• npm run build:demo: Build static demo site into dist-demo/ for GitHub Pages.

## Architectural Constraints

• Zero runtime dependencies: Never add packages to dependencies in package.json.
• No native <select> elements: Month, year, hour, and minute selection must use button grids exclusively.
• Strict 24-hour time format: Do not add AM/PM support.
• Default export only in src/index.js: Do not mix named and default exports so UMD <script> consumers can use window.AnsDateTimePicker directly.
• Keep types and docs synced: Any new option, attribute, or public method must be reflected in types/index.d.ts, README.md, and llms.txt.