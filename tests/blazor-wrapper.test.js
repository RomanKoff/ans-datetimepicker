// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { init, setValue, dispose } from '../src/wrappers/blazor/ans-datetimepicker-blazor.js';

describe('Blazor Interop Wrapper', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('initializes picker, notifies .NET on change, syncs setValue, and disposes cleanly', () => {
        const input = document.createElement('input');
        document.body.appendChild(input);

        const dotNetRef = {
            invokeMethodAsync: vi.fn()
        };

        init(input, dotNetRef, {
            mode: 'date',
            locale: 'ru',
            defaultValue: '2026-12-21'
        });

        expect(input.type).toBe('hidden');
        expect(input.value).toBe('2026-12-21');

        // Simulate user typing a new date into display input
        const display = document.querySelector('input.ans-dtp-display');
        display.value = '25122026';
        display.dispatchEvent(new Event('input', { bubbles: true }));

        expect(dotNetRef.invokeMethodAsync).toHaveBeenCalledWith(
            'HandlePickerChanged',
            '2026-12-25',
            '25.12.2026'
        );

        // Simulate external @bind-Value update from C#
        setValue(input, '2027-01-15');
        expect(input.value).toBe('2027-01-15');
        expect(display.value).toBe('15.01.2027');

        // Dispose restores original input
        dispose(input);
        expect(input.type).toBe('text');
        expect(document.querySelector('input.ans-dtp-display')).toBeNull();
    });
});
