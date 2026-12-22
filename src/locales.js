const LOCALES = {
    ru: {
        months: [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ],
        monthsShort: [
            'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
            'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
        ],
        weekdays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
        firstDayOfWeek: 1, // 1 = Monday, 0 = Sunday
        weekendDays: [6, 0], // Saturday (6) and Sunday (0) via Date.getDay()
        dateFormat: 'DD.MM.YYYY',
        today: 'Сегодня',
        now: 'Сейчас',
        ok: 'ОК',
        cancel: 'Отмена',
        clear: 'Очистить',
        invalidDate: 'Некорректная дата или время',
        outOfRange: 'Дата или время вне допустимого диапазона',
        fixedHolidays: [
            '01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07', '01-08',
            '02-23', '03-08', '05-01', '05-09', '06-12', '11-04'
        ],
        extraHolidays: [
            '2026-01-09', '2026-03-09', '2026-05-11', '2026-12-31',
            '2027-02-22', '2027-05-10', '2027-12-31'
        ],
        workdays: [
            '2027-02-20', '2027-11-13'
        ]
    },
    en: {
        months: [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ],
        monthsShort: [
            'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ],
        weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
        firstDayOfWeek: 0, // 0 = Sunday
        weekendDays: [0, 6], // Sunday (0) and Saturday (6)
        dateFormat: 'YYYY-MM-DD',
        today: 'Today',
        now: 'Now',
        ok: 'OK',
        cancel: 'Cancel',
        clear: 'Clear',
        invalidDate: 'Invalid date or time',
        outOfRange: 'Date or time is out of allowed range',
        fixedHolidays: ['01-01', '12-25'],
        extraHolidays: [],
        workdays: []
    }
};

export function registerLocale(code, definition) {
    const key = code.toLowerCase().trim();
    LOCALES[key] = {
        ...(LOCALES[key] || LOCALES.en),
        ...definition
    };
}

export function resolveLocale(localeOption) {
    if (localeOption && typeof localeOption === 'object') {
        const base = LOCALES[localeOption.base || 'en'] || LOCALES.en;
        return { ...base, ...localeOption };
    }

    let code = localeOption;
    if (!code) {
        const htmlLang = (typeof document !== 'undefined' && document.documentElement.getAttribute('lang')) || 'en';
        code = htmlLang.toLowerCase().trim().split('-')[0];
    } else {
        code = String(code).toLowerCase().trim().split('-')[0];
    }

    return { ...(LOCALES[code] || LOCALES.en) };
}
