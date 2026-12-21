// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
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
        expect(display.value).toBe('2026-12-15');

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
});
