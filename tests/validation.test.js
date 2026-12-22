// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import AnsDateTimePicker from '../src/index.js';

describe('AnsDateTimePicker — Validation, Slots & Holidays', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('disables out-of-bounds day buttons and rejects manual input outside minDate/maxDate', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'date',
            locale: 'en',
            minDate: '2026-12-10',
            maxDate: '2026-12-20',
            defaultValue: '2026-12-15'
        });

        picker.open();
        const popup = document.querySelector('.ans-dtp-popup');

        expect(popup.querySelector('[data-iso="2026-12-09"]').disabled).toBe(true);
        expect(popup.querySelector('[data-iso="2026-12-10"]').disabled).toBe(false);
        expect(popup.querySelector('[data-iso="2026-12-21"]').disabled).toBe(true);
        picker.close(false);

        // Attempt manual input of disabled date -> reverts on blur
        const display = document.querySelector('input.ans-dtp-display');
        display.value = '2026-12-05';
        display.dispatchEvent(new Event('input', { bubbles: true }));
        expect(picker.getValue()).toBe('2026-12-15');

        display.dispatchEvent(new Event('blur'));
        expect(display.value).toBe('2026-12-05');
        expect(picker.getValue()).toBe('');
        expect(display.classList.contains('is-invalid')).toBe(true);

        picker.destroy();
    });

    it('snaps time to nearest allowed slot in allowedRanges (lunch break scenario)', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'time',
            allowedRanges: ['09:00/12:30', '13:30/18:00'],
            defaultValue: '13:05' // inside blocked lunch break -> snaps forward to 13:30
        });

        expect(picker.getValue()).toBe('13:30');

        // Stepping backward from 13:30 skips 12:31..13:29 and lands on 12:30
        picker.open();
        document.querySelector('[data-act="min-down"]').click();
        document.querySelector('[data-act="ok"]').click();

        expect(picker.getValue()).toBe('12:30');
        picker.destroy();
    });

    it('highlights holidays and clears weekend status on working Saturdays', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        // In ru locale: 2027-02-20 is Saturday (working weekend), 2027-02-22 is Monday (extraHoliday)
        const picker = new AnsDateTimePicker(input, {
            mode: 'date',
            locale: 'ru',
            defaultValue: '2027-02-15'
        });

        picker.open();
        const popup = document.querySelector('.ans-dtp-popup');

        const workingSaturday = popup.querySelector('[data-iso="2027-02-20"]');
        const extraHolidayMonday = popup.querySelector('[data-iso="2027-02-22"]');

        expect(workingSaturday.classList.contains('is-weekend')).toBe(false);
        expect(extraHolidayMonday.classList.contains('is-weekend')).toBe(true);

        picker.destroy();
    });

    it('respects custom isDateDisabled and isTimeDisabled callbacks', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'datetime',
            locale: 'en',
            defaultValue: '2026-12-21T10:00',
            isDateDisabled: (date) => date.getDate() === 22,
            isTimeDisabled: (_date, hours) => hours % 2 !== 0 // block odd hours
        });

        picker.open();
        const popup = document.querySelector('.ans-dtp-popup');
        expect(popup.querySelector('[data-iso="2026-12-22"]').disabled).toBe(true);

        // Hour up from 10 skips 11 and jumps to 12
        popup.querySelector('[data-act="hour-up"]').click();
        popup.querySelector('[data-act="ok"]').click();

        expect(picker.getValue()).toBe('2026-12-21T12:00');
        picker.destroy();
    });

    it('supports separator-assisted typing and single-digit segments like 1.2.2026 9:0', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const picker = new AnsDateTimePicker(input, {
            mode: 'datetime',
            locale: 'ru'
        });

        const display = document.querySelector('input.ans-dtp-display');

        // Type '1.2.2026 9:0' character by character
        for (const ch of '1.2.2026 9:0') {
            display.value += ch;
            display.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // Before blur: '1.' -> '01.', '2.' -> '01.02.', '9:' -> '09:', trailing '0' stays '0' until blur
        expect(display.value).toBe('01.02.2026 09:0');

        // On blur: normalizes trailing single digit to '00' and commits valid ISO value
        display.dispatchEvent(new Event('blur'));

        expect(display.value).toBe('01.02.2026 09:00');
        expect(picker.getValue()).toBe('2026-02-01T09:00');
        expect(display.classList.contains('is-invalid')).toBe(false);

        picker.destroy();
    });

    it('marks input invalid and triggers onInvalid when blurred with out-of-range value', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const onInvalid = vi.fn();
        const picker = new AnsDateTimePicker(input, {
            mode: 'date',
            locale: 'ru',
            minDate: '2026-12-10',
            maxDate: '2026-12-20',
            onInvalid
        });

        const display = document.querySelector('input.ans-dtp-display');
        display.value = '05.12.2026';
        display.dispatchEvent(new Event('input', { bubbles: true }));
        display.dispatchEvent(new Event('blur'));

        expect(picker.getValue()).toBe('');
        expect(display.classList.contains('is-invalid')).toBe(true);
        expect(onInvalid).toHaveBeenCalledWith('05.12.2026', 'range', picker);

        // Selecting a valid date clears invalid state
        picker.setValue('2026-12-15', true);
        expect(display.classList.contains('is-invalid')).toBe(false);
        expect(picker.getValue()).toBe('2026-12-15');

        picker.destroy();
    });

});
