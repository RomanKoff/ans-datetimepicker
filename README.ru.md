# ans-datetimepicker

[![npm version](https://img.shields.io/npm/v/ans-datetimepicker?logo=npm)](https://www.npmjs.com/package/ans-datetimepicker)
[![npm downloads](https://img.shields.io/npm/dm/ans-datetimepicker?logo=npm)](https://www.npmjs.com/package/ans-datetimepicker)

RU | [EN](./README.md)

Лёгкий выбор даты, времени, даты-времени и диапазона дат на чистом Vanilla JS и CSS-переменных без единой внешней зависимости. Спроектирован для быстрого ввода с клавиатуры, полностью кнопочной навигации (без нативных выпадающих списков `<select/>`) и полной совместимости с темами Bootstrap 5.

Теги: datepicker, datetimepicker, timepicker, daterangepicker, vanilla-js, bootstrap5, zero-dependency.
  
**[Живая демонстрация](https://romankoff.github.io/ans-datetimepicker/)**

## Возможности

* **Ноль зависимостей:** чистый Vanilla JS + встроенные SVG-иконки (~7.4 КБ JS + ~1.3 КБ CSS в gzip).
* **4 встроенных режима:** `date` (дата), `time` (время в строгом 24-часовом формате), `datetime` (дата и время) и `range` (диапазон дат).
* **Ориентация на быстрый ввод с клавиатуры:** вводите цифры подряд (`18122026` → `18.12.2026`) или используйте разделители (`.`, `/`, `-`, ` `, `:`) для однозначных значений (`1.2.2026 9:0` → `01.02.2026 09:00`), с нативной валидацией браузера (`is-invalid` / `reportValidity()`) и свободой редактирования через `Backspace`/`Delete`.
* **Полностью кнопочная навигация:** плавный переход по сеткам «Дни → Месяцы → Годы» и «Часы → Минуты» без неуклюжих элементов `<select/>`.
* **Умные границы и временные слоты:** поддержка абсолютных границ даты/времени (`minDate`/`maxDate`), суточных рабочих часов (`minTime`/`maxTime`), дискретных разрешённых интервалов (`allowedRanges`) и пользовательских функций проверки (`isDateDisabled`, `isTimeDisabled`).
* **Готовый ISO-формат для сервера:** автоматически синхронизирует отформатированное значение для пользователя (`ДД.ММ.ГГГГ ЧЧ:ММ`) со скрытым полем `<input type="hidden">`, содержащим строгую ISO-строку (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`, `YYYY-MM-DD/YYYY-MM-DD`) для удобной привязки на бэкенде (ASP.NET Core, Razor Pages, Blazor, PHP и др.).
* **Локализация и производственный календарь:** встроенные локали `en` и `ru` (автоопределение по `<html lang="...">`), регистрация собственных локалей, настройка начала недели (`Воскресенье` или `Понедельник`), подсветка выходных, государственных праздников и перенесённых рабочих суббот.
* **Совместимость с Bootstrap 5 и тёмной темой:** использует CSS-переменные `--ans-dtp-*`, привязанные к токенам Bootstrap 5 (`--bs-primary`, `--bs-body-bg`, `data-bs-theme="dark"`), но отлично выглядит и автономно без Bootstrap.

---

## Установка

### Через npm
```bash
npm install ans-datetimepicker
```

### Через CDN / прямое подключение `<script/>`
```html
<link rel="stylesheet" href="path/to/ans-datetimepicker.min.css" />
<script src="path/to/ans-datetimepicker.umd.cjs" defer></script>
```

---

## Быстрый старт

### 1. Декларативное использование (автоинициализация)

Добавьте атрибут `data-dtp` к любому `<input/>`. Поля, добавленные на страницу позже динамически через AJAX/HTMX/SPA, инициализируются автоматически через `MutationObserver`.
```html
<!-- Дата -->
<input type="text" name="StartDate" data-dtp="date" placeholder="ДД.ММ.ГГГГ" />

<!-- Время (24ч) -->
<input type="text" name="StartTime" data-dtp="time" placeholder="ЧЧ:ММ" />

<!-- Дата и время -->
<input type="text" name="CreatedAt" data-dtp="datetime" data-dtp-locale="ru" />

<!-- Диапазон дат -->
<input type="text" name="Period" data-dtp="range" min="2026-01-01" max="2026-12-31" />
```

### 2. Программный JavaScript API

```javascript
import AnsDateTimePicker from 'ans-datetimepicker';
import 'ans-datetimepicker/css';

const picker = new AnsDateTimePicker('#event-date', {
  mode: 'datetime',
  locale: 'ru',
  minDate: '2026-01-01',
  maxDate: '2027-12-31',
  holidays: ['2026-05-11'],
  workdays: ['2027-02-20'],
  onChange: (isoValue, displayValue, instance) => {
    console.log('ISO для сервера:', isoValue, 'Отображаемое:', displayValue);
  }
});

// Методы управления
picker.setValue('2026-12-31T23:59', true);
console.log(picker.getValue());
picker.open();
picker.close();
picker.destroy();
```

---

## Параметры конфигурации и HTML-атрибуты

| JS-опция | HTML-атрибут | По умолчанию | Описание |
| :--- | :--- | :--- | :--- |
| `mode` | `data-dtp` | `'date'` | Режим работы: `'date'`, `'time'`, `'datetime'` или `'range'`. |
| `locale` | `data-dtp-locale` | `<html lang>` или `'en'` |	Код локали (`'en'`, `'ru'` или свой зарегистрированный код) либо объект локали. |
| `dateFormat` | `data-dtp-format` | Из локали | Шаблон формата отображения (`'DD.MM.YYYY'`, `'YYYY-MM-DD'`, `'MM/DD/YYYY'`). |
| `firstDayOfWeek` | `data-dtp-first-day` | `0` (`en`) / `1` (`ru`) | Первый день недели (`0` — Воскресенье, `1` — Понедельник). |
| `minDate` | `min` или `data-dtp-min` | `null` | Минимальная доступная дата (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm` или `Date`). |
| `maxDate` | `max` или `data-dtp-max` | `null` | Максимальная доступная дата (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm` или `Date`). |
| `minTime` | `data-dtp-min-time` (или `min` в режиме `time`) | `null` | Минимальное доступное время суток (`HH:mm`, например `'09:00'`). |
| `maxTime` | `data-dtp-max-time` (или `max` в режиме `time`) | `null` | Максимальное доступное время суток (`HH:mm`, например `'18:00'`). |
| `allowedRanges` | `data-dtp-ranges` | `null` | Массив разрешённых ISO-слотов (`'09:00/12:00'`, `'2026-12-20/2026-12-22'` или `'2026-12-20T10:00/2026-12-20T13:00'`). |
| `isDateDisabled` | — | `null` | Пользовательская функция `(date: Date) => boolean` для блокировки отдельных дат. |
| `isTimeDisabled` | — | `null` | Пользовательская функция `(date: Date, hours: number, minutes: number) => boolean` для блокировки времени. |
| `holidays` | `data-dtp-holidays` | `[]` | Массив ISO-дат (`YYYY-MM-DD`), подсвечиваемых как праздничные дни. |
| `workdays` | `data-dtp-workdays` | `[]` | Массив ISO-дат (`YYYY-MM-DD`), отменяющих статус выходного дня (для рабочих суббот). |
| `defaultValue` | `value` | `''` |	Начальное ISO-значение (`YYYY-MM-DD, HH:mm, YYYY-MM-DDTHH:mm` или `YYYY-MM-DD/YYYY-MM-DD`). |
| `onChange` | — | `null` | Коллбэк `(isoValue, displayValue, instance) => void` при изменении значения. |
| `onInvalid` | — | `null` | Коллбэк `(rawValue, reason, instance) => void` (`reason`: `'invalid'` \| `'range'`) при потере фокуса с некорректным или запрещённым значением. Также отправляет событие `dtp:invalid`, добавляет класс `is-invalid` и вызывает `reportValidity()`. |

---

## Ограничения диапазонов и временные слоты

### Декларативные слоты времени (пример с обеденным перерывом)

```html
<input type="text"
       data-dtp="time"
       data-dtp-ranges='["09:00/12:30", "13:30/18:00"]' />
```

### Комбинированные границы даты-времени + суточные рабочие часы

```html
<input type="text"
       data-dtp="datetime"
       min="2026-12-18T11:30"
       max="2026-12-26T16:00"
       data-dtp-min-time="09:00"
       data-dtp-max-time="18:00" />
```

---

## Пользовательские функции валидации

```javascript
new AnsDateTimePicker('#booking', {
  mode: 'datetime',
  isDateDisabled: (date) => date.getDay() === 0 || date.getDay() === 6, // Блокируем выходные
  isTimeDisabled: (date, hours) => hours % 2 !== 0 // Блокируем нечётные часы
});
```

---

## Пользовательские локали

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

## Стилизация и CSS-переменные

Внешний вид легко настраивается переопределением CSS-переменных на классе `.ans-dtp-popup`:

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

## Интеграция с фреймворками

В состав `ans-datetimepicker` входят лёгкие обёртки с поддержкой tree-shaking для **React**, **Vue 3** и **Blazor** прямо «из коробки» (без установки дополнительных пакетов).

### React

Импортируйте компонент `<AnsDatePicker />` или хук `useAnsDateTimePicker` из `ans-datetimepicker/react`:

```tsx
import { useState } from 'react';
import { AnsDatePicker } from 'ans-datetimepicker/react';
import 'ans-datetimepicker/css';

export function BookingForm() {
    const [date, setDate] = useState('2026-12-21');

    return (
        <AnsDatePicker
            mode="date"
            locale="ru"
            value={date}
            onChange={(isoValue) => setDate(isoValue)}
            className="form-control"
            placeholder="Выберите дату"
        />
    );
}
```

### Vue 3

Импортируйте компонент `AnsDatePicker` из `ans-datetimepicker/vue` с полноценной поддержкой `v-model`:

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
        locale="ru"
        class="form-control"
        placeholder="Выберите дату и время"
    />
</template>
```

### Blazor (Server / WebAssembly)

1. Скопируйте `dist/blazor.js` (или `node_modules/ans-datetimepicker/dist/blazor.js`) в папку `wwwroot/js/ans-datetimepicker-blazor.js` вашего проекта, а компонент `AnsDatePicker.razor` из `node_modules/ans-datetimepicker/src/wrappers/blazor/AnsDatePicker.razor` — в папку `Components` или `Shared`.
2. Подключите `ans-datetimepicker.min.css` в `App.razor` или `index.html`.
3. Используйте `<AnsDatePicker />` внутри `<EditForm>` с двусторонним связыванием `@bind-Value` и валидацией через DataAnnotations:

```razor
<EditForm Model="@_model" OnValidSubmit="@HandleSubmit">
    <DataAnnotationsValidator />

    <AnsDatePicker @bind-Value="_model.EventDate"
                   Mode="date"
                   Locale="ru"
                   class="form-control" />

    <button type="submit" class="btn btn-primary mt-3">Сохранить</button>
</EditForm>

@code {
    private EventModel _model = new();

    private void HandleSubmit()
    {
        // _model.EventDate содержит чистую ISO-строку даты (например, "2026-12-21")
    }

    public class EventModel
    {
        [Required]
        public string EventDate { get; set; } = string.Empty;
    }
}
```

---

## Благодарности

Спроектировано и разработано в сотрудничестве с **Google Gemini** (ИИ-ассистентом разработчика), который помог проработать архитектуру без зависимостей, маску ввода с клавиатуры, конвейер валидации слотов и определения типов TypeScript.

---

## Лицензия

MIT © [RomanKoff](./LICENSE.md)