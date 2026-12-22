import './style.scss';
import { registerLocale, resolveLocale } from './locales.js';

const ICONS = {
    left: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0"/></svg>',
    right: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"/></svg>',
    up: '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7.646 4.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1-.708.708L8 5.707l-5.646 5.647a.5.5 0 0 1-.708-.708z"/></svg>',
    down: '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"/></svg>'
};

const PAD = (n) => String(n).padStart(2, '0');

function toIsoDate(d) {
    return `${d.getFullYear()}-${PAD(d.getMonth() + 1)}-${PAD(d.getDate())}`;
}

function formatDateByPattern(d, pattern) {
    return pattern
        .replace('YYYY', String(d.getFullYear()))
        .replace('MM', PAD(d.getMonth() + 1))
        .replace('DD', PAD(d.getDate()));
}

function parseTimeMinutes(str) {
    if (!str) return null;
    const m = String(str).trim().match(/^(\d{1,2}):(\d{1,2})$/);
    if (!m) return null;
    const h = +m[1];
    const min = +m[2];
    if (h > 23 || min > 59) return null;
    return h * 60 + min;
}

function parseIsoSingleDate(str) {
    if (!str) return null;
    if (str instanceof Date) {
        return isNaN(str.getTime()) ? null : new Date(str.getTime());
    }
    const m = String(str).trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/);
    if (!m) return null;
    const hasTime = Boolean(m[4] !== undefined && m[5] !== undefined);
    const d = new Date(+m[1], +m[2] - 1, +m[3], hasTime ? +m[4] : 0, hasTime ? +m[5] : 0, 0, 0);
    if (isNaN(d.getTime())) return null;
    d._hasTime = hasTime;
    return d;
}

// Parse allowed range item: 'HH:mm/HH:mm', 'YYYY-MM-DD/YYYY-MM-DD', or 'YYYY-MM-DDTHH:mm/YYYY-MM-DDTHH:mm'
function parseAllowedRanges(rawList) {
    if (!Array.isArray(rawList) || !rawList.length) return null;
    const parsed = [];

    for (const item of rawList) {
        if (typeof item !== 'string' || !item.includes('/')) continue;
        const [rawStart, rawEnd] = item.split('/').map((s) => s.trim());

        const tStart = parseTimeMinutes(rawStart);
        const tEnd = parseTimeMinutes(rawEnd);
        if (tStart !== null && tEnd !== null) {
            parsed.push({ type: 'time', startMin: tStart, endMin: tEnd });
            continue;
        }

        const dStart = parseIsoSingleDate(rawStart);
        const dEnd = parseIsoSingleDate(rawEnd);
        if (dStart && dEnd) {
            if (!dEnd._hasTime) {
                dEnd.setHours(23, 59, 59, 999);
            }
            parsed.push({ type: 'datetime', start: dStart, end: dEnd });
        }
    }

    return parsed.length ? parsed : null;
}

function parseIsoValue(val, mode) {
    if (!val) return null;
    val = String(val).trim();

    if (mode === 'time') {
        const m = val.match(/^(\d{1,2}):(\d{1,2})/);
        if (!m) return null;
        const d = new Date();
        d.setHours(Math.min(23, +m[1]), Math.min(59, +m[2]), 0, 0);
        return { start: d, end: null };
    }

    if (mode === 'range') {
        const parts = val.split('/');
        const d1 = parseIsoSingleDate(parts[0]);
        const d2 = parts[1] ? parseIsoSingleDate(parts[1]) : null;
        return d1 ? { start: d1, end: d2 } : null;
    }

    const d = parseIsoSingleDate(val);
    return d ? { start: d, end: null } : null;
}

function parseFormattedInput(str, mode, dateFormat) {
    if (!str) return null;
    str = str.trim();

    if (mode === 'time') {
        const m = str.match(/^(\d{2}):(\d{2})$/);
        if (!m || +m[1] > 23 || +m[2] > 59) return null;
        const d = new Date();
        d.setHours(+m[1], +m[2], 0, 0);
        return d;
    }

    let datePart = str;
    let hours = 0;
    let minutes = 0;

    if (mode === 'datetime') {
        const spaceIdx = str.indexOf(' ');
        if (spaceIdx === -1) return null;
        datePart = str.slice(0, spaceIdx).trim();
        const timePart = str.slice(spaceIdx + 1).trim();
        const tm = timePart.match(/^(\d{2}):(\d{2})$/);
        if (!tm || +tm[1] > 23 || +tm[2] > 59) return null;
        hours = +tm[1];
        minutes = +tm[2];
    }

    const sepMatch = dateFormat.match(/[^YMD]/);
    const sep = sepMatch ? sepMatch[0] : '.';
    const fmtParts = dateFormat.split(sep);
    const valParts = datePart.split(sep);

    if (fmtParts.length !== 3 || valParts.length !== 3) return null;

    let year, month, day;
    for (let i = 0; i < 3; i++) {
        const token = fmtParts[i];
        const num = Number(valParts[i]);
        if (!Number.isInteger(num)) return null;
        if (token === 'YYYY') {
            if (valParts[i].length !== 4) return null;
            year = num;
        } else if (token === 'MM') {
            if (valParts[i].length !== 2) return null;
            month = num;
        } else if (token === 'DD') {
            if (valParts[i].length !== 2) return null;
            day = num;
        }
    }

    const d = new Date(year, month - 1, day, hours, minutes, 0, 0);
    if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
    return d;
}

// Normalize single-digit segments on blur (e.g. '1.2.2026 9:0' -> '01.02.2026 09:00')
function normalizeShortInput(str, mode, dateFormat) {
    if (!str) return '';
    str = str.trim();

    if (mode === 'time') {
        const parts = str.split(':');
        if (parts.length === 2 && /^\d{1,2}$/.test(parts[0]) && /^\d{1,2}$/.test(parts[1])) {
            return `${PAD(parts[0])}:${PAD(parts[1])}`;
        }
        return str;
    }

    const sepMatch = dateFormat.match(/[^YMD]/);
    const sep = sepMatch ? sepMatch[0] : '.';
    const fmtParts = dateFormat.split(sep);

    let datePart = str;
    let timePart = '';

    if (mode === 'datetime') {
        const spaceIdx = str.indexOf(' ');
        if (spaceIdx === -1) return str;
        datePart = str.slice(0, spaceIdx).trim();
        timePart = str.slice(spaceIdx + 1).trim();
    }

    const dateSegs = datePart.split(/[^0-9]/).filter(Boolean);
    if (dateSegs.length === 3 && fmtParts.length === 3) {
        const paddedDate = dateSegs.map((seg, idx) => (fmtParts[idx] === 'YYYY' ? seg : seg.padStart(2, '0'))).join(sep);
        if (mode === 'date') return paddedDate;

        const timeSegs = timePart.split(':').filter(Boolean);
        if (timeSegs.length === 2 && /^\d{1,2}$/.test(timeSegs[0]) && /^\d{1,2}$/.test(timeSegs[1])) {
            return `${paddedDate} ${PAD(timeSegs[0])}:${PAD(timeSegs[1])}`;
        }
    }

    return str;
}

// Smart input mask supporting both continuous digits and manual separators ('.', '/', '-', ' ', ':')
function applyInputMask(input, mode, dateFormat) {
    let raw = input.value;
    if (!raw) return;

    const lastChar = raw.slice(-1);
    const isSeparatorTyped = /[.\-/: ]/.test(lastChar);

    if (mode === 'time') {
        if (lastChar === ':') {
            const left = raw.slice(0, -1).replace(/\D/g, '');
            if (left.length === 1) {
                input.value = PAD(left) + ':';
                return;
            }
        }
        const digits = raw.replace(/\D/g, '');
        let res = '';
        if (digits.length > 0) res += digits.slice(0, 2);
        if (digits.length > 2) res += ':' + digits.slice(2, 4);
        else if (digits.length === 2 && lastChar === ':') res += ':';
        input.value = res;
        return;
    }

    const sepMatch = dateFormat.match(/[^YMD]/);
    const sep = sepMatch ? sepMatch[0] : '.';
    const fmtParts = dateFormat.split(sep);

    // Pad 1-digit segment when user explicitly types a separator (e.g. '1.' -> '01.', '1.2.' -> '01.02.', '9:' -> '09:')
    if (isSeparatorTyped) {
        const spaceIdx = raw.indexOf(' ');
        if (mode === 'datetime' && spaceIdx !== -1) {
            const dateSection = raw.slice(0, spaceIdx);
            const timeSection = raw.slice(spaceIdx + 1);
            if (lastChar === ':' && timeSection.endsWith(':')) {
                const hourPart = timeSection.slice(0, -1).replace(/\D/g, '');
                if (hourPart.length === 1) {
                    input.value = `${dateSection} ${PAD(hourPart)}:`;
                    return;
                }
            }
        } else if (lastChar !== ' ' && lastChar !== ':') {
            const withoutLast = raw.slice(0, -1);
            const segs = withoutLast.split(sep);
            const curIdx = segs.length - 1;
            if (curIdx >= 0 && curIdx < 3 && fmtParts[curIdx] !== 'YYYY' && /^\d$/.test(segs[curIdx])) {
                segs[curIdx] = PAD(segs[curIdx]);
                input.value = segs.join(sep) + sep;
                return;
            }
        }
    }

    const digits = raw.replace(/\D/g, '');
    let res = '';
    const isIsoOrder = dateFormat.startsWith('YYYY');

    if (isIsoOrder) {
        if (digits.length > 0) res += digits.slice(0, 4);
        if (digits.length > 4) res += sep + digits.slice(4, 6);
        else if (digits.length === 4 && isSeparatorTyped && lastChar !== ' ' && lastChar !== ':') res += sep;
        if (digits.length > 6) res += sep + digits.slice(6, 8);
        else if (digits.length === 6 && isSeparatorTyped && lastChar !== ' ' && lastChar !== ':') res += sep;
    } else {
        if (digits.length > 0) res += digits.slice(0, 2);
        else if (digits.length === 2 && isSeparatorTyped && lastChar !== ' ' && lastChar !== ':') res += sep;
        if (digits.length > 2) res += sep + digits.slice(2, 4);
        if (digits.length > 4) res += sep + digits.slice(4, 8);
        else if (digits.length === 4 && isSeparatorTyped && lastChar !== ' ' && lastChar !== ':') res += sep;
    }

    if (mode === 'datetime') {
        if (digits.length > 8) res += ' ' + digits.slice(8, 10);
        else if (digits.length === 8 && lastChar === ' ') res += ' ';
        if (digits.length > 10) res += ':' + digits.slice(10, 12);
        else if (digits.length === 10 && lastChar === ':') res += ':';
    }

    input.value = res;
}

const INSTANCES = new WeakMap();

class AnsDateTimePicker {
    constructor(target, options = {}) {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (!el) {
            throw new Error('[AnsDateTimePicker] Target input element not found.');
        }

        if (INSTANCES.has(el)) {
            return INSTANCES.get(el);
        }

        this.hidden = el;
        this.options = options;

        const rawMode = (options.mode || el.dataset.dtp || 'date').toLowerCase();
        this.mode = ['date', 'time', 'datetime', 'range'].includes(rawMode) ? rawMode : 'date';

        // Resolve locale with JS options and data-* attribute overrides
        const localeOpt = options.locale || el.dataset.dtpLocale || null;
        this.locale = resolveLocale(localeOpt);

        if (options.dateFormat || el.dataset.dtpFormat) {
            this.locale.dateFormat = options.dateFormat || el.dataset.dtpFormat;
        }
        if (typeof options.firstDayOfWeek === 'number') {
            this.locale.firstDayOfWeek = options.firstDayOfWeek;
        } else if (el.dataset.dtpFirstDay !== undefined) {
            this.locale.firstDayOfWeek = Number(el.dataset.dtpFirstDay);
        }
        if (Array.isArray(options.weekendDays)) {
            this.locale.weekendDays = options.weekendDays;
        }

        // Parse absolute boundaries (date or datetime) and daily time-of-day boundaries
        const rawMin = options.minDate || el.getAttribute('min') || el.dataset.dtpMin;
        const rawMax = options.maxDate || el.getAttribute('max') || el.dataset.dtpMax;

        this.minDate = parseIsoSingleDate(rawMin);
        this.maxDate = parseIsoSingleDate(rawMax);

        const rawMinTime = options.minTime || el.dataset.dtpMinTime || (this.mode === 'time' ? rawMin : null);
        const rawMaxTime = options.maxTime || el.dataset.dtpMaxTime || (this.mode === 'time' ? rawMax : null);

        this.minTimeMinutes = parseTimeMinutes(rawMinTime);
        this.maxTimeMinutes = parseTimeMinutes(rawMaxTime);

        // Parse allowed ranges (JS array or JSON in data-dtp-ranges)
        let rawRanges = options.allowedRanges || null;
        if (!rawRanges && el.dataset.dtpRanges) {
            try {
                rawRanges = JSON.parse(el.dataset.dtpRanges);
            } catch { /* ignore */ }
        }
        this.allowedRanges = parseAllowedRanges(rawRanges);

        // Custom validation hooks
        this.customDateDisabled = typeof options.isDateDisabled === 'function' ? options.isDateDisabled : null;
        this.customTimeDisabled = typeof options.isTimeDisabled === 'function' ? options.isTimeDisabled : null;

        // Merge holidays and working weekend overrides
        this.fixedHolidays = new Set(options.fixedHolidays || this.locale.fixedHolidays || []);
        this.extraHolidays = new Set([
            ...(this.locale.extraHolidays || []),
            ...(Array.isArray(window.ansDtpHolidays) ? window.ansDtpHolidays : []),
            ...(Array.isArray(options.holidays) ? options.holidays : [])
        ]);
        if (el.dataset.dtpHolidays) {
            try {
                JSON.parse(el.dataset.dtpHolidays).forEach((d) => this.extraHolidays.add(d));
            } catch { /* ignore */ }
        }

        this.workdays = new Set([
            ...(this.locale.workdays || []),
            ...(Array.isArray(window.ansDtpWorkdays) ? window.ansDtpWorkdays : []),
            ...(Array.isArray(options.workdays) ? options.workdays : [])
        ]);
        if (el.dataset.dtpWorkdays) {
            try {
                JSON.parse(el.dataset.dtpWorkdays).forEach((d) => this.workdays.add(d));
            } catch { /* ignore */ }
        }

        this.onChange = typeof options.onChange === 'function' ? options.onChange : null;

        this.onInvalid = typeof options.onInvalid === 'function' ? options.onInvalid : null;

        this.originalType = this.hidden.type;
        this.createDisplayInput();

        const initialVal = options.defaultValue !== undefined ? options.defaultValue : this.hidden.value;
        const parsed = parseIsoValue(initialVal, this.mode);
        const now = new Date();

        this.selectedStart = parsed ? parsed.start : null;
        this.selectedEnd = parsed ? parsed.end : null;

        const baseDate = this.selectedStart || now;
        let initialViewDate = baseDate;
        if (!this.selectedStart) {
            if (this.minDate && initialViewDate < this.minDate) initialViewDate = this.minDate;
            if (this.maxDate && initialViewDate > this.maxDate) initialViewDate = this.maxDate;
        }
        this.viewYear = initialViewDate.getFullYear();
        this.viewMonth = initialViewDate.getMonth();
        this.hours = this.selectedStart ? this.selectedStart.getHours() : now.getHours();
        this.minutes = this.selectedStart ? this.selectedStart.getMinutes() : now.getMinutes();

        if (this.mode === 'time' || this.mode === 'datetime') {
            this.snapToNearestAllowedTime();
        }

        this.view = this.mode === 'time' ? 'time' : 'days';
        this.popup = null;
        this.snapshot = null;

        this.syncInputs(false);
        this.bindEvents();

        this.hidden.setAttribute('data-dtp-ready', '1');
        INSTANCES.set(this.hidden, this);
    }

    createDisplayInput() {
        this.display = document.createElement('input');
        this.display.type = 'text';
        this.display.className = `${this.hidden.className || ''} ans-dtp-display`.trim();
        if (this.hidden.placeholder) this.display.placeholder = this.hidden.placeholder;
        if (this.hidden.disabled) this.display.disabled = true;
        if (this.hidden.required) this.display.required = true;
        if (this.mode === 'range') this.display.readOnly = true;

        this.hidden.type = 'hidden';
        this.hidden.insertAdjacentElement('afterend', this.display);
    }

    isHoliday(date) {
        const iso = toIsoDate(date);
        if (this.extraHolidays.has(iso)) return true;
        const mmdd = `${PAD(date.getMonth() + 1)}-${PAD(date.getDate())}`;
        return this.fixedHolidays.has(mmdd);
    }

    isWeekendOrHoliday(date) {
        const iso = toIsoDate(date);
        if (this.workdays.has(iso)) return false;
        if ((this.locale.weekendDays || []).includes(date.getDay())) return true;
        return this.isHoliday(date);
    }

    isDisabledDate(date) {
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
        const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

        if (this.minDate) {
            const min = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), this.minDate.getDate());
            if (dayStart < min) return true;
        }
        if (this.maxDate) {
            const max = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), this.maxDate.getDate());
            if (dayStart > max) return true;
        }

        if (this.allowedRanges) {
            const dateRanges = this.allowedRanges.filter((r) => r.type === 'datetime');
            if (dateRanges.length > 0) {
                const overlapsAny = dateRanges.some((r) => dayEnd >= r.start && dayStart <= r.end);
                if (!overlapsAny) return true;
            }
        }

        if (this.customDateDisabled && this.customDateDisabled(new Date(dayStart))) {
            return true;
        }

        return false;
    }

    isMonthDisabled(year, month) {
        const monthStart = new Date(year, month, 1, 0, 0, 0, 0);
        const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999);

        if (this.minDate) {
            const min = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), this.minDate.getDate());
            if (monthEnd < min) return true;
        }
        if (this.maxDate) {
            const max = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), this.maxDate.getDate());
            if (monthStart > max) return true;
        }
        if (this.allowedRanges) {
            const dateRanges = this.allowedRanges.filter((r) => r.type === 'datetime');
            if (dateRanges.length > 0 && !dateRanges.some((r) => monthEnd >= r.start && monthStart <= r.end)) {
                return true;
            }
        }
        return false;
    }

    isYearDisabled(year) {
        const yearStart = new Date(year, 0, 1, 0, 0, 0, 0);
        const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

        if (this.minDate) {
            const min = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), this.minDate.getDate());
            if (yearEnd < min) return true;
        }
        if (this.maxDate) {
            const max = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), this.maxDate.getDate());
            if (yearStart > max) return true;
        }
        if (this.allowedRanges) {
            const dateRanges = this.allowedRanges.filter((r) => r.type === 'datetime');
            if (dateRanges.length > 0 && !dateRanges.some((r) => yearEnd >= r.start && yearStart <= r.end)) {
                return true;
            }
        }
        return false;
    }

    isTimeAllowed(h, m, targetDate = this.selectedStart) {
        const total = h * 60 + m;

        // 1. Daily time bounds
        if (this.minTimeMinutes !== null && total < this.minTimeMinutes) return false;
        if (this.maxTimeMinutes !== null && total > this.maxTimeMinutes) return false;

        const refDate = targetDate || new Date();
        const candidate = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate(), h, m, 0, 0);

        // 2. Absolute datetime bounds
        if (this.mode === 'datetime') {
            if (this.minDate && this.minDate._hasTime && candidate < this.minDate) return false;
            if (this.maxDate && this.maxDate._hasTime && candidate > this.maxDate) return false;
        }

        // 3. Allowed discrete ranges
        if (this.allowedRanges) {
            const matchesRange = this.allowedRanges.some((r) => {
                if (r.type === 'time') {
                    return total >= r.startMin && total <= r.endMin;
                }
                if (r.type === 'datetime') {
                    return candidate >= r.start && candidate <= r.end;
                }
                return false;
            });
            if (!matchesRange) return false;
        }

        // 4. Custom time hook
        if (this.customTimeDisabled && this.customTimeDisabled(new Date(candidate), h, m)) {
            return false;
        }

        return true;
    }

    isHourAllowed(h, targetDate = this.selectedStart) {
        for (let m = 0; m < 60; m++) {
            if (this.isTimeAllowed(h, m, targetDate)) return true;
        }
        return false;
    }

    // Find nearest valid time on the active date if current (hours:minutes) falls into a blocked slot
    snapToNearestAllowedTime() {
        if (this.isTimeAllowed(this.hours, this.minutes, this.selectedStart)) return;
        const current = this.hours * 60 + this.minutes;

        for (let delta = 1; delta < 1440; delta++) {
            const forward = current + delta;
            if (forward < 1440) {
                const fh = Math.floor(forward / 60);
                const fm = forward % 60;
                if (this.isTimeAllowed(fh, fm, this.selectedStart)) {
                    this.hours = fh;
                    this.minutes = fm;
                    return;
                }
            }
            const backward = current - delta;
            if (backward >= 0) {
                const bh = Math.floor(backward / 60);
                const bm = backward % 60;
                if (this.isTimeAllowed(bh, bm, this.selectedStart)) {
                    this.hours = bh;
                    this.minutes = bm;
                    return;
                }
            }
        }
    }

    stepTime(deltaMinutes) {
        const startTotal = this.hours * 60 + this.minutes;
        for (let step = 1; step <= 1440; step++) {
            const nextTotal = (startTotal + deltaMinutes * step + 1440) % 1440;
            const nh = Math.floor(nextTotal / 60);
            const nm = nextTotal % 60;
            if (this.isTimeAllowed(nh, nm, this.selectedStart)) {
                this.hours = nh;
                this.minutes = nm;
                return;
            }
        }
    }

    stepHour(deltaHours) {
        for (let step = 1; step <= 24; step++) {
            const nextH = (this.hours + deltaHours * step + 24) % 24;
            if (this.isHourAllowed(nextH, this.selectedStart)) {
                this.hours = nextH;
                this.snapToNearestAllowedTime();
                return;
            }
        }
    }

    isDisabledDateTime(date) {
        if (this.isDisabledDate(date)) return true;
        if (this.mode === 'time' || this.mode === 'datetime') {
            return !this.isTimeAllowed(date.getHours(), date.getMinutes(), date);
        }
        return false;
    }

    syncInputs(emitChange = true) {
        const fmt = this.locale.dateFormat;

        this.clearValidationError();

        if (!this.selectedStart) {
            this.display.value = '';
            this.hidden.value = '';
        } else if (this.mode === 'time') {
            this.snapToNearestAllowedTime();
            const t = `${PAD(this.hours)}:${PAD(this.minutes)}`;
            this.display.value = t;
            this.hidden.value = t;
        } else if (this.mode === 'datetime') {
            this.snapToNearestAllowedTime();
            this.selectedStart.setHours(this.hours, this.minutes, 0, 0);
            this.display.value = `${formatDateByPattern(this.selectedStart, fmt)} ${PAD(this.hours)}:${PAD(this.minutes)}`;
            this.hidden.value = `${toIsoDate(this.selectedStart)}T${PAD(this.hours)}:${PAD(this.minutes)}`;
        } else if (this.mode === 'range') {
            if (this.selectedEnd) {
                this.display.value = `${formatDateByPattern(this.selectedStart, fmt)} — ${formatDateByPattern(this.selectedEnd, fmt)}`;
                this.hidden.value = `${toIsoDate(this.selectedStart)}/${toIsoDate(this.selectedEnd)}`;
            } else {
                this.display.value = `${formatDateByPattern(this.selectedStart, fmt)} — ...`;
                this.hidden.value = '';
            }
        } else {
            this.display.value = formatDateByPattern(this.selectedStart, fmt);
            this.hidden.value = toIsoDate(this.selectedStart);
        }

        if (emitChange) {
            this.hidden.dispatchEvent(new Event('change', { bubbles: true }));
            if (this.onChange) {
                this.onChange(this.hidden.value, this.display.value, this);
            }
        }
    }

    getExpectedIso(d) {
        if (this.mode === 'time') return `${PAD(d.getHours())}:${PAD(d.getMinutes())}`;
        if (this.mode === 'datetime') return `${toIsoDate(d)}T${PAD(d.getHours())}:${PAD(d.getMinutes())}`;
        return toIsoDate(d);
    }

    bindEvents() {
        this._onFocusOpen = () => this.open();
        this.display.addEventListener('focus', this._onFocusOpen);
        this.display.addEventListener('click', this._onFocusOpen);

        if (this.mode !== 'range') {
            this._onInput = (e) => {
                this.clearValidationError();
                if (e.inputType && e.inputType.startsWith('delete')) return;
                applyInputMask(this.display, this.mode, this.locale.dateFormat);

                const parsed = parseFormattedInput(this.display.value, this.mode, this.locale.dateFormat);
                if (parsed && !this.isDisabledDateTime(parsed)) {
                    this.selectedStart = parsed;
                    this.viewYear = parsed.getFullYear();
                    this.viewMonth = parsed.getMonth();
                    if (this.mode === 'time' || this.mode === 'datetime') {
                        this.hours = parsed.getHours();
                        this.minutes = parsed.getMinutes();
                    }
                    this.syncInputs(true);
                    if (this.popup) this.render();
                } else if (!this.display.value.trim()) {
                    this.selectedStart = null;
                    this.hidden.value = '';
                    if (this.popup) this.render();
                }
            };

            this._onBlur = () => {
                const rawVal = this.display.value.trim();
                if (!rawVal) {
                    this.clearValidationError();
                    return;
                }

                const normalized = normalizeShortInput(rawVal, this.mode, this.locale.dateFormat);
                const parsed = parseFormattedInput(normalized, this.mode, this.locale.dateFormat);

                if (!parsed) {
                    this.selectedStart = null;
                    this.hidden.value = '';
                    this.setValidationError('invalid');
                    return;
                }

                if (this.isDisabledDateTime(parsed)) {
                    this.selectedStart = null;
                    this.hidden.value = '';
                    this.setValidationError('range');
                    return;
                }

                // Valid input (including normalized single-digit parts like '1.2.2026 9:0')
                const prevIso = this.hidden.value;
                this.selectedStart = parsed;
                this.viewYear = parsed.getFullYear();
                this.viewMonth = parsed.getMonth();
                if (this.mode === 'time' || this.mode === 'datetime') {
                    this.hours = parsed.getHours();
                    this.minutes = parsed.getMinutes();
                }
                this.syncInputs(prevIso !== this.getExpectedIso(parsed));
                if (this.popup) this.render();
            };

            this.display.addEventListener('input', this._onInput);
            this.display.addEventListener('blur', this._onBlur);
        }
    }

    open() {
        if (this.popup || this.display.disabled) return;

        document.querySelectorAll('.ans-dtp-popup').forEach((el) => el._dtpInstance?.close(false));

        this.snapshot = {
            start: this.selectedStart ? new Date(this.selectedStart) : null,
            end: this.selectedEnd ? new Date(this.selectedEnd) : null,
            hours: this.hours,
            minutes: this.minutes
        };

        this.view = this.mode === 'time' ? 'time' : 'days';
        this.popup = document.createElement('div');
        this.popup.className = `ans-dtp-popup ${this.mode === 'time' ? 'is-time-only' : ''}`;
        this.popup._dtpInstance = this;

        document.body.appendChild(this.popup);
        this.render();
        this.position();

        this._onDocClick = (e) => {
            if (this.popup && !this.popup.contains(e.target) && e.target !== this.display) {
                this.close(true);
            }
        };
        this._onKeyDown = (e) => {
            if (e.key === 'Escape') this.close(false);
        };
        this._onScrollResize = () => this.position();

        setTimeout(() => {
            document.addEventListener('mousedown', this._onDocClick);
            document.addEventListener('keydown', this._onKeyDown);
            window.addEventListener('resize', this._onScrollResize);
            window.addEventListener('scroll', this._onScrollResize, true);
        }, 0);
    }

    close(commit = true) {
        if (!this.popup) return;

        if (!commit && this.snapshot) {
            this.selectedStart = this.snapshot.start;
            this.selectedEnd = this.snapshot.end;
            this.hours = this.snapshot.hours;
            this.minutes = this.snapshot.minutes;
            this.syncInputs(false);
        } else if (commit) {
            this.syncInputs(true);
        }

        document.removeEventListener('mousedown', this._onDocClick);
        document.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('resize', this._onScrollResize);
        window.removeEventListener('scroll', this._onScrollResize, true);

        this.popup.remove();
        this.popup = null;
    }

    position() {
        if (!this.popup) return;
        const rect = this.display.getBoundingClientRect();
        const popRect = this.popup.getBoundingClientRect();
        const margin = 8;
        const gap = 4;

        const spaceBelow = window.innerHeight - rect.bottom - margin;
        const spaceAbove = rect.top - margin;

        let top;
        if (spaceBelow >= popRect.height + gap) {
            top = rect.bottom + gap;
        } else if (spaceAbove >= popRect.height + gap) {
            top = rect.top - popRect.height - gap;
        } else if (spaceAbove > spaceBelow) {
            top = margin;
        } else {
            top = Math.max(margin, window.innerHeight - popRect.height - margin);
        }

        let left = rect.left;
        if (left + popRect.width > window.innerWidth - margin) {
            left = Math.max(margin, window.innerWidth - popRect.width - margin);
        }

        this.popup.style.top = `${top}px`;
        this.popup.style.left = `${left}px`;
    }

    render() {
        if (!this.popup) return;

        if (this.view === 'days') this.renderDays();
        else if (this.view === 'months') this.renderMonths();
        else if (this.view === 'years') this.renderYears();
        else if (this.view === 'time') this.renderTimeOnly();
        else if (this.view === 'hours') this.renderHoursGrid();
        else if (this.view === 'minutes') this.renderMinutesGrid();

        this.position();
    }

    renderDays() {
        const today = new Date();
        const firstDayOfWeek = this.locale.firstDayOfWeek ?? 1;
        const firstDay = new Date(this.viewYear, this.viewMonth, 1);
        const startOffset = (firstDay.getDay() - firstDayOfWeek + 7) % 7;
        const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
        const prevMonthDays = new Date(this.viewYear, this.viewMonth, 0).getDate();

        let cellsHtml = '';
        for (let i = 0; i < 42; i++) {
            let dayNum, cellMonth = this.viewMonth, cellYear = this.viewYear, isOther = false;

            if (i < startOffset) {
                dayNum = prevMonthDays - startOffset + i + 1;
                cellMonth--;
                if (cellMonth < 0) { cellMonth = 11; cellYear--; }
                isOther = true;
            } else if (i >= startOffset + daysInMonth) {
                dayNum = i - startOffset - daysInMonth + 1;
                cellMonth++;
                if (cellMonth > 11) { cellMonth = 0; cellYear++; }
                isOther = true;
            } else {
                dayNum = i - startOffset + 1;
            }

            const cellDate = new Date(cellYear, cellMonth, dayNum);
            const isWeekend = this.isWeekendOrHoliday(cellDate);
            const isToday = toIsoDate(cellDate) === toIsoDate(today);
            const disabled = this.isDisabledDate(cellDate);

            let isSelected = false;
            let isInRange = false;

            if (this.selectedStart && toIsoDate(cellDate) === toIsoDate(this.selectedStart)) {
                isSelected = true;
            }
            if (this.mode === 'range' && this.selectedEnd) {
                if (toIsoDate(cellDate) === toIsoDate(this.selectedEnd)) isSelected = true;
                const t = cellDate.getTime();
                const t1 = new Date(this.selectedStart.getFullYear(), this.selectedStart.getMonth(), this.selectedStart.getDate()).getTime();
                const t2 = new Date(this.selectedEnd.getFullYear(), this.selectedEnd.getMonth(), this.selectedEnd.getDate()).getTime();
                if (t > t1 && t < t2) isInRange = true;
            }

            const classes = [
                'ans-dtp-popup__cell',
                isOther ? 'is-other-month' : '',
                isWeekend ? 'is-weekend' : '',
                isToday ? 'is-today' : '',
                isSelected ? 'is-selected' : '',
                isInRange ? 'is-in-range' : ''
            ].filter(Boolean).join(' ');

            cellsHtml += `<button type="button" class="${classes}" data-iso="${toIsoDate(cellDate)}" ${disabled ? 'disabled' : ''}>${dayNum}</button>`;
        }

        const weekdaysHtml = Array.from({ length: 7 }, (_, idx) => {
            const actualDayOfWeek = (firstDayOfWeek + idx) % 7;
            const isWeekendCol = (this.locale.weekendDays || []).includes(actualDayOfWeek);
            const label = this.locale.weekdays[idx];
            return `<span class="${isWeekendCol ? 'is-weekend' : ''}">${label}</span>`;
        }).join('');

        let footerHtml = '';
        if (this.mode === 'datetime') {
            footerHtml = `
        <div class="ans-dtp-popup__footer is-split">
          ${this.getTimeSpinnerHtml()}
          <div class="ans-dtp-popup__footer-actions">
            <button type="button" class="ans-dtp-popup__link-btn" data-act="now">${this.locale.now}</button>
            <div class="ans-dtp-popup__action-row">
              <button type="button" class="ans-dtp-popup__link-btn" data-act="ok">${this.locale.ok}</button>
              <button type="button" class="ans-dtp-popup__link-btn" data-act="cancel">${this.locale.cancel}</button>
            </div>
          </div>
        </div>
      `;
        } else if (this.mode === 'range') {
            footerHtml = `
        <div class="ans-dtp-popup__footer">
          <button type="button" class="ans-dtp-popup__link-btn" data-act="clear">${this.locale.clear}</button>
          <button type="button" class="ans-dtp-popup__link-btn" data-act="ok">${this.locale.ok}</button>
          <button type="button" class="ans-dtp-popup__link-btn" data-act="cancel">${this.locale.cancel}</button>
        </div>
      `;
        } else {
            footerHtml = `
        <div class="ans-dtp-popup__footer">
          <button type="button" class="ans-dtp-popup__link-btn" data-act="today">${this.locale.today}</button>
          <button type="button" class="ans-dtp-popup__link-btn" data-act="cancel">${this.locale.cancel}</button>
        </div>
      `;
        }

        const prevM = this.viewMonth === 0 ? 11 : this.viewMonth - 1;
        const prevY = this.viewMonth === 0 ? this.viewYear - 1 : this.viewYear;
        const nextM = this.viewMonth === 11 ? 0 : this.viewMonth + 1;
        const nextY = this.viewMonth === 11 ? this.viewYear + 1 : this.viewYear;

        const prevDisabled = this.isMonthDisabled(prevY, prevM);
        const nextDisabled = this.isMonthDisabled(nextY, nextM);

        this.popup.innerHTML = `
      <div class="ans-dtp-popup__header">
        <button type="button" class="ans-dtp-popup__nav-btn" data-act="prev-month" ${prevDisabled ? 'disabled' : ''}>${ICONS.left}</button>
        <button type="button" class="ans-dtp-popup__title-btn" data-act="to-months">${this.locale.months[this.viewMonth]} ${this.viewYear}</button>
        <button type="button" class="ans-dtp-popup__nav-btn" data-act="next-month" ${nextDisabled ? 'disabled' : ''}>${ICONS.right}</button>
      </div>
      <div class="ans-dtp-popup__weekdays">${weekdaysHtml}</div>
      <div class="ans-dtp-popup__days">${cellsHtml}</div>
      ${footerHtml}
    `;

        this.bindPopupActions();
    }

    renderMonths() {
        const cells = this.locale.monthsShort.map((name, mIdx) => {
            const isSelected = this.selectedStart && this.selectedStart.getFullYear() === this.viewYear && this.selectedStart.getMonth() === mIdx;
            const disabled = this.isMonthDisabled(this.viewYear, mIdx);
            return `<button type="button" class="ans-dtp-popup__cell ${isSelected ? 'is-selected' : ''}" data-month="${mIdx}" ${disabled ? 'disabled' : ''}>${name}</button>`;
        }).join('');

        const prevYearDisabled = this.isYearDisabled(this.viewYear - 1);
        const nextYearDisabled = this.isYearDisabled(this.viewYear + 1);

        this.popup.innerHTML = `
      <div class="ans-dtp-popup__header">
        <button type="button" class="ans-dtp-popup__nav-btn" data-act="prev-year" ${prevYearDisabled ? 'disabled' : ''}>${ICONS.left}</button>
        <button type="button" class="ans-dtp-popup__title-btn" data-act="to-years">${this.viewYear}</button>
        <button type="button" class="ans-dtp-popup__nav-btn" data-act="next-year" ${nextYearDisabled ? 'disabled' : ''}>${ICONS.right}</button>
      </div>
      <div class="ans-dtp-popup__grid-3">${cells}</div>
    `;

        this.bindPopupActions();
    }

    renderYears() {
        const startYear = Math.floor(this.viewYear / 12) * 12;
        let cells = '';
        for (let y = startYear; y < startYear + 12; y++) {
            const isSelected = this.selectedStart && this.selectedStart.getFullYear() === y;
            const disabled = this.isYearDisabled(y);
            cells += `<button type="button" class="ans-dtp-popup__cell ${isSelected ? 'is-selected' : ''}" data-year="${y}" ${disabled ? 'disabled' : ''}>${y}</button>`;
        }

        const prevDecadeDisabled = Array.from({ length: 12 }, (_, i) => startYear - 12 + i).every((y) => this.isYearDisabled(y));
        const nextDecadeDisabled = Array.from({ length: 12 }, (_, i) => startYear + 12 + i).every((y) => this.isYearDisabled(y));

        this.popup.innerHTML = `
      <div class="ans-dtp-popup__header">
        <button type="button" class="ans-dtp-popup__nav-btn" data-act="prev-decade" ${prevDecadeDisabled ? 'disabled' : ''}>${ICONS.left}</button>
        <span>${startYear}—${startYear + 11}</span>
        <button type="button" class="ans-dtp-popup__nav-btn" data-act="next-decade" ${nextDecadeDisabled ? 'disabled' : ''}>${ICONS.right}</button>
      </div>
      <div class="ans-dtp-popup__grid-3">${cells}</div>
    `;

        this.bindPopupActions();
    }

    getTimeSpinnerHtml() {
        return `
      <div class="ans-dtp-popup__time-box">
        <div class="ans-dtp-popup__time-col">
          <button type="button" class="ans-dtp-popup__nav-btn" data-act="hour-up">${ICONS.up}</button>
          <button type="button" class="ans-dtp-popup__time-val" data-act="to-hours">${PAD(this.hours)}</button>
          <button type="button" class="ans-dtp-popup__nav-btn" data-act="hour-down">${ICONS.down}</button>
        </div>
        <span class="ans-dtp-popup__time-sep">:</span>
        <div class="ans-dtp-popup__time-col">
          <button type="button" class="ans-dtp-popup__nav-btn" data-act="min-up">${ICONS.up}</button>
          <button type="button" class="ans-dtp-popup__time-val" data-act="to-minutes">${PAD(this.minutes)}</button>
          <button type="button" class="ans-dtp-popup__nav-btn" data-act="min-down">${ICONS.down}</button>
        </div>
      </div>
    `;
    }

    renderTimeOnly() {
        this.popup.innerHTML = `
      ${this.getTimeSpinnerHtml()}
      <div class="ans-dtp-popup__footer">
        <button type="button" class="ans-dtp-popup__link-btn" data-act="ok">${this.locale.ok}</button>
        <button type="button" class="ans-dtp-popup__link-btn" data-act="cancel">${this.locale.cancel}</button>
      </div>
    `;
        this.bindPopupActions();
    }

    renderHoursGrid() {
        let cells = '';
        for (let h = 0; h < 24; h++) {
            const disabled = !this.isHourAllowed(h);
            cells += `<button type="button" class="ans-dtp-popup__cell ${this.hours === h ? 'is-selected' : ''}" data-hour="${h}" ${disabled ? 'disabled' : ''}>${h}</button>`;
        }
        this.popup.innerHTML = `<div class="ans-dtp-popup__grid-6">${cells}</div>`;
        this.bindPopupActions();
    }

    renderMinutesGrid() {
        let cells = '';
        for (let m = 0; m < 60; m += 5) {
            const disabled = !this.isTimeAllowed(this.hours, m);
            cells += `<button type="button" class="ans-dtp-popup__cell ${this.minutes === m ? 'is-selected' : ''}" data-minute="${m}" ${disabled ? 'disabled' : ''}>${PAD(m)}</button>`;
        }
        this.popup.innerHTML = `<div class="ans-dtp-popup__grid-6">${cells}</div>`;
        this.bindPopupActions();
    }

    bindPopupActions() {
        this.popup.querySelectorAll('[data-iso]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const picked = parseIsoSingleDate(btn.dataset.iso);
                if (!picked) return;

                if (this.mode === 'range') {
                    if (!this.selectedStart || (this.selectedStart && this.selectedEnd)) {
                        this.selectedStart = picked;
                        this.selectedEnd = null;
                    } else if (picked < this.selectedStart) {
                        this.selectedEnd = this.selectedStart;
                        this.selectedStart = picked;
                    } else {
                        this.selectedEnd = picked;
                    }
                    this.syncInputs(false);
                    this.render();
                } else if (this.mode === 'datetime') {
                    this.selectedStart = picked;
                    this.snapToNearestAllowedTime();
                    this.syncInputs(false);
                    this.render();
                } else {
                    this.selectedStart = picked;
                    this.close(true);
                }
            });
        });

        this.popup.querySelectorAll('[data-month]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.viewMonth = +btn.dataset.month;
                this.view = 'days';
                this.render();
            });
        });

        this.popup.querySelectorAll('[data-year]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.viewYear = +btn.dataset.year;
                this.view = 'months';
                this.render();
            });
        });

        this.popup.querySelectorAll('[data-hour]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.hours = +btn.dataset.hour;
                if (!this.selectedStart) this.selectedStart = new Date();
                this.snapToNearestAllowedTime();
                this.syncInputs(false);
                this.view = this.mode === 'time' ? 'time' : 'days';
                this.render();
            });
        });

        this.popup.querySelectorAll('[data-minute]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.minutes = +btn.dataset.minute;
                if (!this.selectedStart) this.selectedStart = new Date();
                this.snapToNearestAllowedTime();
                this.syncInputs(false);
                this.view = this.mode === 'time' ? 'time' : 'days';
                this.render();
            });
        });

        this.popup.querySelectorAll('[data-act]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const act = btn.dataset.act;
                if (act === 'prev-month') {
                    this.viewMonth--;
                    if (this.viewMonth < 0) { this.viewMonth = 11; this.viewYear--; }
                    this.render();
                } else if (act === 'next-month') {
                    this.viewMonth++;
                    if (this.viewMonth > 11) { this.viewMonth = 0; this.viewYear++; }
                    this.render();
                } else if (act === 'prev-year') {
                    this.viewYear--;
                    this.render();
                } else if (act === 'next-year') {
                    this.viewYear++;
                    this.render();
                } else if (act === 'prev-decade') {
                    this.viewYear -= 12;
                    this.render();
                } else if (act === 'next-decade') {
                    this.viewYear += 12;
                    this.render();
                } else if (act === 'to-months') {
                    this.view = 'months';
                    this.render();
                } else if (act === 'to-years') {
                    this.view = 'years';
                    this.render();
                } else if (act === 'to-hours') {
                    this.view = 'hours';
                    this.render();
                } else if (act === 'to-minutes') {
                    this.view = 'minutes';
                    this.render();
                } else if (act === 'hour-up') {
                    if (!this.selectedStart) this.selectedStart = new Date();
                    this.stepHour(1);
                    this.syncInputs(false);
                    this.render();
                } else if (act === 'hour-down') {
                    if (!this.selectedStart) this.selectedStart = new Date();
                    this.stepHour(-1);
                    this.syncInputs(false);
                    this.render();
                } else if (act === 'min-up') {
                    if (!this.selectedStart) this.selectedStart = new Date();
                    this.stepTime(1);
                    this.syncInputs(false);
                    this.render();
                } else if (act === 'min-down') {
                    if (!this.selectedStart) this.selectedStart = new Date();
                    this.stepTime(-1);
                    this.syncInputs(false);
                    this.render();
                } else if (act === 'today') {
                    const now = new Date();
                    if (!this.isDisabledDate(now)) {
                        this.selectedStart = now;
                        this.close(true);
                    }
                } else if (act === 'now') {
                    const now = new Date();
                    if (!this.isDisabledDate(now)) {
                        this.selectedStart = now;
                        this.hours = now.getHours();
                        this.minutes = now.getMinutes();
                        this.snapToNearestAllowedTime();
                        this.close(true);
                    }
                } else if (act === 'clear') {
                    this.selectedStart = null;
                    this.selectedEnd = null;
                    this.close(true);
                } else if (act === 'ok') {
                    this.close(true);
                } else if (act === 'cancel') {
                    this.close(false);
                }
            });
        });
    }

    getValue() {
        return this.hidden.value;
    }

    setValue(isoValue, emitChange = false) {
        const parsed = parseIsoValue(isoValue, this.mode);
        this.selectedStart = parsed ? parsed.start : null;
        this.selectedEnd = parsed ? parsed.end : null;
        if (this.selectedStart) {
            this.viewYear = this.selectedStart.getFullYear();
            this.viewMonth = this.selectedStart.getMonth();
            if (this.mode === 'time' || this.mode === 'datetime') {
                this.hours = this.selectedStart.getHours();
                this.minutes = this.selectedStart.getMinutes();
                this.snapToNearestAllowedTime();
            }
        }
        this.syncInputs(emitChange);
        if (this.popup) this.render();
    }

    destroy() {
        this.close(false);
        this.display.removeEventListener('focus', this._onFocusOpen);
        this.display.removeEventListener('click', this._onFocusOpen);
        if (this._onInput) this.display.removeEventListener('input', this._onInput);
        if (this._onBlur) this.display.removeEventListener('blur', this._onBlur);

        this.display.remove();
        this.hidden.type = this.originalType || 'text';
        this.hidden.removeAttribute('data-dtp-ready');
        INSTANCES.delete(this.hidden);
    }

    clearValidationError() {
        this.display.classList.remove('is-invalid');
        if (typeof this.display.setCustomValidity === 'function') {
            this.display.setCustomValidity('');
        }
    }

    setValidationError(reason = 'invalid') {
        const msg = reason === 'range'
            ? (this.locale.outOfRange || 'Date or time is out of allowed range')
            : (this.locale.invalidDate || 'Invalid date or time');

        this.display.classList.add('is-invalid');
        if (typeof this.display.setCustomValidity === 'function') {
            this.display.setCustomValidity(msg);
            if (typeof this.display.reportValidity === 'function') {
                this.display.reportValidity();
            }
        }

        this.hidden.dispatchEvent(new CustomEvent('dtp:invalid', {
            bubbles: true,
            detail: { value: this.display.value, reason, message: msg }
        }));

        if (this.onInvalid) {
            this.onInvalid(this.display.value, reason, this);
        }
    }

}

AnsDateTimePicker.registerLocale = registerLocale;
AnsDateTimePicker.getInstance = (el) => INSTANCES.get(typeof el === 'string' ? document.querySelector(el) : el) || null;
AnsDateTimePicker.initAll = (root = document) => {
    root.querySelectorAll('input[data-dtp]:not([data-dtp-ready])').forEach((el) => {
        new AnsDateTimePicker(el);
    });
};

if (typeof document !== 'undefined') {
    const boot = () => {
        AnsDateTimePicker.initAll();
        const observer = new MutationObserver((mutations) => {
            for (const m of mutations) {
                if (m.addedNodes.length) {
                    AnsDateTimePicker.initAll();
                    break;
                }
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
}

export default AnsDateTimePicker;