# ans-datetimepicker

[![npm version](https://img.shields.io/npm/v/ans-datetimepicker?logo=npm)](https://www.npmjs.com/package/ans-datetimepicker)
[![npm downloads](https://img.shields.io/npm/dm/ans-datetimepicker?logo=npm)](https://www.npmjs.com/package/ans-datetimepicker)

EN | [RU](./README.ru.md)

A lightweight, zero-dependency date, time, date-time, and date-range picker built with Vanilla JS and CSS variables. Designed for fast keyboard entry, button-driven navigation (no native `<select>` dropdowns), and seamless Bootstrap 5 theme compatibility.

Tags: datepicker, datetimepicker, timepicker, daterangepicker, vanilla-js, bootstrap5, zero-dependency.

**[Live Demo](https://romankoff.github.io/ans-datetimepicker/)**

## Features

* **Zero Dependencies:** Pure Vanilla JS + inline SVG icons (~7.1 KB JS + ~1.3 KB CSS gzipped).
* **4 Built-in Modes:** `date`, `time` (strict 24-hour format), `datetime`, and `range`.
* **Keyboard-First UX:** Type digits directly (`18122026` → `18.12.2026`) or use separators (`.`, `/`, `-`, ` `, `:`) for single-digit segments (`1.2.2026 9:0` → `01.02.2026 09:00`), with native Constraint Validation (`is-invalid` / `reportValidity()`) and full `Backspace`/`Delete` freedom.
* **Button-Only Navigation:** Drill down smoothly through Days → Months → Years and Hours → Minutes grids without clunky `<select>` elements.
* **Smart Bounds & Slots:** Supports absolute date/datetime bounds (`minDate`/`maxDate`), daily working hours (`minTime`/`maxTime`), discrete allowed slots (`allowedRanges`), and custom validation hooks (`isDateDisabled`, `isTimeDisabled`).
* **Server-Ready ISO Values:** Automatically syncs formatted display values (`DD.MM.YYYY HH:mm`) with a hidden input holding strict ISO strings (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`, `YYYY-MM-DD/YYYY-MM-DD`) for effortless backend binding (ASP.NET Core, Razor Pages, Blazor, PHP, etc.).
* **i18n & Holiday Support:** Built-in `en` and `ru` locales (auto-detected via `<html lang="...">`), custom locale registration, configurable week start (`Sunday` or `Monday`), and weekend/holiday highlighting.
* **Bootstrap 5 & Dark Mode Ready:** Uses `--ans-dtp-*` CSS variables mapped to Bootstrap 5 tokens (`--bs-primary`, `--bs-body-bg`, `data-bs-theme="dark"`), while looking great standalone without Bootstrap.

---

## Installation

### Via npm
```bash
npm install ans-datetimepicker
```

### Via CDN / Direct `<script>`
```html
<link rel="stylesheet" href="path/to/ans-datetimepicker.min.css" />
<script src="path/to/ans-datetimepicker.umd.cjs" defer></script>
```

---

## Quick Start

### 1. Declarative Usage (Auto-Initialized)
Add the `data-dtp` attribute to any `<input>`. Dynamic inputs added later via AJAX/HTMX/SPA are initialized automatically via `MutationObserver`.

```html
<!-- Date -->
<input type="text" name="StartDate" data-dtp="date" placeholder="YYYY-MM-DD" />

<!-- Time (24h) -->
<input type="text" name="StartTime" data-dtp="time" placeholder="HH:MM" />

<!-- Date & Time -->
<input type="text" name="CreatedAt" data-dtp="datetime" data-dtp-locale="ru" />

<!-- Date Range -->
<input type="text" name="Period" data-dtp="range" min="2026-01-01" max="2026-12-31" />
```

### 2. Programmatic JavaScript API
```javascript
import AnsDateTimePicker from 'ans-datetimepicker';
import 'ans-datetimepicker/css';

const picker = new AnsDateTimePicker('#event-date', {
  mode: 'datetime',
  locale: 'en',
  minDate: '2026-01-01',
  maxDate: '2027-12-31',
  holidays: ['2026-07-04'],
  workdays: ['2027-02-20'],
  onChange: (isoValue, displayValue, instance) => {
    console.log('Server ISO:', isoValue, 'Display:', displayValue);
  }
});

// Control methods
picker.setValue('2026-12-31T23:59', true);
console.log(picker.getValue());
picker.open();
picker.close();
picker.destroy();
```
---

## Configuration Options & Data Attributes

| JS Option | HTML Attribute | Default | Description |
| :--- | :--- | :--- | :--- |
| `mode` | `data-dtp` | `'date'` | Picker mode: `'date'`, `'time'`, `'datetime'`, or `'range'`. |
| `locale` | `data-dtp-locale` | `<html lang>` or `'en'` | Locale code (`'en'`, `'ru'`, or custom registered code) or locale object. |
| `dateFormat` | `data-dtp-format` | Locale default | Display format pattern (`'DD.MM.YYYY'`, `'YYYY-MM-DD'`, `'MM/DD/YYYY'`). |
| `firstDayOfWeek` | `data-dtp-first-day` | `0` (`en`) / `1` (`ru`) | First day of week (`0` = Sunday, `1` = Monday). |
| `minDate` | `min` or `data-dtp-min` | `null` | Minimum selectable date (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`, or `Date`). |
| `maxDate` | `max` or `data-dtp-max` | `null` | Maximum selectable date (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`, or `Date`). |
| `minTime` | `data-dtp-min-time` (or `min` in `time` mode) | `null` | Minimum selectable time of day (`HH:mm`, e.g. `'09:00'`). |
| `maxTime` | `data-dtp-max-time` (or `max` in `time` mode) | `null` | Maximum selectable time of day (`HH:mm`, e.g. `'18:00'`). |
| `allowedRanges` | `data-dtp-ranges` | `null` | Array of allowed ISO slots (`'09:00/12:00'`, `'2026-12-20/2026-12-22'`, or `'2026-12-20T10:00/2026-12-20T13:00'`). |
| `isDateDisabled` | — | `null` | Custom callback `(date: Date) => boolean` to disable specific dates. |
| `isTimeDisabled` | — | `null` | Custom callback `(date: Date, hours: number, minutes: number) => boolean` to disable specific times. |
| `holidays` | `data-dtp-holidays` | `[]` | Array of ISO dates (`YYYY-MM-DD`) highlighted as holidays. |
| `workdays` | `data-dtp-workdays` | `[]` | Array of ISO dates (`YYYY-MM-DD`) overriding weekends as working days. |
| `defaultValue` | `value` | `''` | Initial ISO value (`YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`, or `YYYY-MM-DD/YYYY-MM-DD`). |
| `onChange` | — | `null` | Callback `(isoValue, displayValue, instance) => void`. |
| `onInvalid` | — | `null` | Callback `(rawValue, reason, instance) => void` (`reason`: `'invalid'` \| `'range'`) triggered on `blur` when input is invalid or out of bounds. Also dispatches a `dtp:invalid` event and sets `is-invalid` + native validity. |

---

## Range Constraints & Time Slots

### Declarative Time Slots (Lunch Break Example)
```html
<input type="text"
       data-dtp="time"
       data-dtp-ranges='["09:00/12:30", "13:30/18:00"]' />
```

### Combined DateTime Bounds + Daily Working Hours
```html
<input type="text"
       data-dtp="datetime"
       min="2026-12-18T11:30"
       max="2026-12-26T16:00"
       data-dtp-min-time="09:00"
       data-dtp-max-time="18:00" />
```

### Custom Validation Callbacks
```javascript
new AnsDateTimePicker('#booking', {
  mode: 'datetime',
  isDateDisabled: (date) => date.getDay() === 0 || date.getDay() === 6, // Block weekends
  isTimeDisabled: (date, hours) => hours % 2 !== 0 // Block odd hours
});
```

---

## Custom Locales

```javascript
AnsDateTimePicker.registerLocale('de', {
  months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  monthsShort: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  firstDayOfWeek: 1,
  weekendDays: [6, 0],
  dateFormat: 'DD.MM.YYYY',
  today: 'Heute',
  now: 'Jetzt',
  ok: 'OK',
  cancel: 'Abbrechen',
  clear: 'Löschen',
  invalidDate: 'Ungültiges Datum oder Uhrzeit',
  outOfRange: 'Datum oder Uhrzeit außerhalb des zulässigen Bereichs'
});
```

---

## Styling & CSS Variables

Customize the appearance by overriding CSS custom properties on `.ans-dtp-popup`:

```css
.ans-dtp-popup {
  --ans-dtp-primary: #005aaa;
  --ans-dtp-bg: #ffffff;
  --ans-dtp-color: #212529;
  --ans-dtp-border: #dee2e6;
  --ans-dtp-danger: #e70f47;
  --ans-dtp-radius: 0.25rem;
}
```

---

## Framework Integrations

`ans-datetimepicker` ships with lightweight, tree-shakeable wrappers for **React**, **Vue 3**, and **Blazor** out of the box (no extra packages required).

### React

Import the `<AnsDatePicker />` component or the `useAnsDateTimePicker` hook from `ans-datetimepicker/react`:

```tsx
import { useState } from 'react';
import { AnsDatePicker } from 'ans-datetimepicker/react';
import 'ans-datetimepicker/css';

export function BookingForm() {
    const [date, setDate] = useState('2026-12-21');

    return (
        <AnsDatePicker
            mode="date"
            value={date}
            onChange={(isoValue) => setDate(isoValue)}
            className="form-control"
            placeholder="Select date"
        />
    );
}
```

### Vue 3

Import the `AnsDatePicker` component from `ans-datetimepicker/vue` with full `v-model` support:

```vue
<script setup>
import { ref } from 'vue';
import { AnsDatePicker } from 'ans-datetimepicker/vue';
import 'ans-datetimepicker/css';

const startDate = ref('2026-12-21T14:30');
</script>

<template>
    <AnsDatePicker
        v-model="startDate"
        mode="datetime"
        class="form-control"
        placeholder="Select date & time"
    />
</template>
```

### Blazor (Server / WebAssembly)

1. Copy `dist/blazor.js` (or `node_modules/ans-datetimepicker/dist/blazor.js`) to your project's `wwwroot/js/ans-datetimepicker-blazor.js` and copy `AnsDatePicker.razor` from `node_modules/ans-datetimepicker/src/wrappers/blazor/AnsDatePicker.razor` into your `Components` / `Shared` folder.
2. Include `ans-datetimepicker.min.css` in `App.razor` or `index.html`.
3. Use `<AnsDatePicker />` inside an `<EditForm>` with two-way `@bind-Value` binding:

```razor
<EditForm Model="@_model" OnValidSubmit="@HandleSubmit">
    <DataAnnotationsValidator />

    <AnsDatePicker @bind-Value="_model.EventDate"
                   Mode="date"
                   Locale="en"
                   class="form-control" />

    <button type="submit" class="btn btn-primary mt-3">Save</button>
</EditForm>

@code {
    private EventModel _model = new();

    private void HandleSubmit()
    {
        // _model.EventDate contains a clean ISO date string (e.g. "2026-12-21")
    }

    public class EventModel
    {
        [Required]
        public string EventDate { get; set; } = string.Empty;
    }
}
```

---

## Acknowledgments

Designed and engineered in collaboration with **Google Gemini** (AI coding assistant), which helped shape the zero-dependency architecture, keyboard-first input mask, slot-based validation pipeline, and TypeScript definitions.

---

## License

MIT © [RomanKoff](./LICENSE.md)
