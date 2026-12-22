export type DtpMode = 'date' | 'time' | 'datetime' | 'range';

export interface DtpLocale {
    months: string[];
    monthsShort: string[];
    weekdays: string[];
    firstDayOfWeek: number;
    weekendDays: number[];
    dateFormat: string;
    today: string;
    now: string;
    ok: string;
    cancel: string;
    clear: string;
    fixedHolidays?: string[];
    extraHolidays?: string[];
    workdays?: string[];
    invalidDate?: string;
    outOfRange?: string;
}

export interface DtpOptions {
    mode?: DtpMode;
    locale?: string | Partial<DtpLocale> & { base?: string };
    dateFormat?: string;
    firstDayOfWeek?: number;
    weekendDays?: number[];
    minDate?: string | Date;
    maxDate?: string | Date;
    minTime?: string;
    maxTime?: string;
    allowedRanges?: string[];
    isDateDisabled?: (date: Date) => boolean;
    isTimeDisabled?: (date: Date, hours: number, minutes: number) => boolean;
    defaultValue?: string;
    fixedHolidays?: string[];
    holidays?: string[];
    workdays?: string[];
    onChange?: (isoValue: string, displayValue: string, instance: AnsDateTimePicker) => void;
    onInvalid?: (rawValue: string, reason: 'invalid' | 'range', instance: AnsDateTimePicker) => void;
}

declare class AnsDateTimePicker {
    constructor(target: string | HTMLInputElement, options?: DtpOptions);
    open(): void;
    close(commit?: boolean): void;
    getValue(): string;
    setValue(isoValue: string, emitChange?: boolean): void;
    destroy(): void;

    static registerLocale(code: string, definition: Partial<DtpLocale>): void;
    static getInstance(target: string | HTMLInputElement): AnsDateTimePicker | null;
    static initAll(root?: ParentNode): void;
}

export default AnsDateTimePicker;
