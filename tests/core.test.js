// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import AnsDateTimePicker from '../src/index.js';

describe('AnsDateTimePicker — Core & UI Navigation', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('converts target input to hidden ISO field and formats display input in ru locale', () => {
        const input = document.createElement('input');
        input.name = 'StartDate';
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'date',
            locale: 'ru',
            defaultValue: '2026-12-21'
        });

        expect(input.type).toBe('hidden');
        expect(input.value).toBe('2026-12-21');
        expect(picker.getValue()).toBe('2026-12-21');

        const displayInput = document.querySelector('input.ans-dtp-display');
        expect(displayInput).not.toBeNull();
        expect(displayInput.value).toBe('21.12.2026');

        picker.destroy();
        expect(input.type).toBe('text');
        expect(document.querySelector('input.ans-dtp-display')).toBeNull();
    });

    it('applies keyboard input mask and parses valid date into ISO', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const onChange = vi.fn();
        const picker = new AnsDateTimePicker(input, {
            mode: 'date',
            locale: 'ru',
            onChange
        });

        const display = document.querySelector('input.ans-dtp-display');
        display.value = '18122026';
        display.dispatchEvent(new Event('input', { bubbles: true }));

        expect(display.value).toBe('18.12.2026');
        expect(picker.getValue()).toBe('2026-12-18');
        expect(onChange).toHaveBeenCalledWith('2026-12-18', '18.12.2026', picker);

        picker.destroy();
    });

    it('supports datetime mode with keyboard mask and time spinner buttons', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'datetime',
            locale: 'ru',
            defaultValue: '2026-12-21T14:30'
        });

        expect(picker.getValue()).toBe('2026-12-21T14:30');
        const display = document.querySelector('input.ans-dtp-display');
        expect(display.value).toBe('21.12.2026 14:30');

        picker.open();
        const popup = document.querySelector('.ans-dtp-popup');
        expect(popup).not.toBeNull();

        popup.querySelector('[data-act="hour-up"]').click();
        popup.querySelector('[data-act="min-up"]').click();
        popup.querySelector('[data-act="ok"]').click();

        expect(picker.getValue()).toBe('2026-12-21T15:31');
        expect(document.querySelector('.ans-dtp-popup')).toBeNull();

        picker.destroy();
    });

    it('selects date range via popup day buttons and swaps bounds if end < start', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'range',
            locale: 'en',
            minDate: '2026-12-01'
        });

        picker.open();
        const popup = document.querySelector('.ans-dtp-popup');

        // Pick end date first (Dec 20), then earlier date (Dec 10)
        popup.querySelector('[data-iso="2026-12-20"]').click();
        popup.querySelector('[data-iso="2026-12-10"]').click();
        popup.querySelector('[data-act="ok"]').click();

        expect(picker.getValue()).toBe('2026-12-10/2026-12-20');
        const display = document.querySelector('input.ans-dtp-display');
        expect(display.value).toBe('2026-12-10 — 2026-12-20');

        picker.destroy();
    });

    it('navigates between Days -> Months -> Years views without native <select>', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'date',
            locale: 'en',
            defaultValue: '2026-05-15'
        });

        picker.open();
        const popup = document.querySelector('.ans-dtp-popup');
        expect(popup.querySelectorAll('select').length).toBe(0);

        // Days -> Months -> Years (2016..2027) -> Next decade (2028..2039)
        popup.querySelector('[data-act="to-months"]').click();
        expect(popup.querySelector('[data-month="0"]')).not.toBeNull();

        popup.querySelector('[data-act="to-years"]').click();
        popup.querySelector('[data-act="next-decade"]').click();
        expect(popup.querySelector('[data-year="2028"]')).not.toBeNull();

        // Pick year 2028 -> Month Aug (7) -> Day 10
        popup.querySelector('[data-year="2028"]').click();
        popup.querySelector('[data-month="7"]').click();
        popup.querySelector('[data-iso="2028-08-10"]').click();

        expect(picker.getValue()).toBe('2028-08-10');
        picker.destroy();
    });

    it('supports custom locale registration and declarative data-dtp initialization', () => {
        AnsDateTimePicker.registerLocale('de', {
            months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
            monthsShort: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
            weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
            firstDayOfWeek: 1,
            weekendDays: [6, 0],
            dateFormat: 'DD.MM.YYYY',
            today: 'Heute',
            cancel: 'Abbrechen'
        });

        const input = document.createElement('input');
        input.setAttribute('data-dtp', 'date');
        input.setAttribute('data-dtp-locale', 'de');
        input.value = '2026-10-03';
        document.body.appendChild(input);

        AnsDateTimePicker.initAll();

        const instance = AnsDateTimePicker.getInstance(input);
        expect(instance).not.toBeNull();
        expect(document.querySelector('input.ans-dtp-display').value).toBe('03.10.2026');

        instance.destroy();
    });

    it('allows typing multi-digit minutes (> 9) sequentially without premature zero-padding', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'time'
        });

        const display = document.querySelector('input.ans-dtp-display');

        // Simulate typing '1', '4', '2', '5' one character at a time
        for (const char of ['1', '4', '2', '5']) {
            display.value += char;
            display.dispatchEvent(new Event('input', { bubbles: true }));
        }

        expect(display.value).toBe('14:25');
        expect(picker.getValue()).toBe('14:25');

        picker.destroy();
    });
});
