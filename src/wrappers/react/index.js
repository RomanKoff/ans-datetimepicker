import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import AnsDateTimePicker from 'ans-datetimepicker';

/**
 * A hook for binding AnsDateTimePicker to an existing ref on <input>.
 */
export function useAnsDateTimePicker(inputRef, options = {}) {
    const pickerRef = useRef(null);
    const onChangeRef = useRef(options.onChange);
    onChangeRef.current = options.onChange;

    const {
        mode,
        locale,
        dateFormat,
        firstDayOfWeek,
        minDate,
        maxDate,
        minTime,
        maxTime,
        allowedRanges,
        isDateDisabled,
        isTimeDisabled,
        holidays,
        workdays,
        defaultValue
    } = options;

    useEffect(() => {
        const el = inputRef?.current;
        if (!el) return;

        const instance = new AnsDateTimePicker(el, {
            mode,
            locale,
            dateFormat,
            firstDayOfWeek,
            minDate,
            maxDate,
            minTime,
            maxTime,
            allowedRanges,
            isDateDisabled,
            isTimeDisabled,
            holidays,
            workdays,
            defaultValue: defaultValue ?? '',
            onChange: (isoValue, displayValue, inst) => {
                onChangeRef.current?.(isoValue, displayValue, inst);
            }
        });

        pickerRef.current = instance;

        return () => {
            instance.destroy();
            pickerRef.current = null;
        };
    }, [
        inputRef,
        mode,
        locale,
        dateFormat,
        firstDayOfWeek,
        minDate,
        maxDate,
        minTime,
        maxTime,
        allowedRanges,
        isDateDisabled,
        isTimeDisabled,
        holidays,
        workdays
    ]);

    return pickerRef;
}

/**
 * Ready-made controlled/uncontrolled component <AnsDatePicker />
 */
export const AnsDatePicker = forwardRef(function AnsDatePicker(props, forwardedRef) {
    const {
        value,
        defaultValue,
        onChange,
        mode,
        locale,
        dateFormat,
        firstDayOfWeek,
        minDate,
        maxDate,
        minTime,
        maxTime,
        allowedRanges,
        isDateDisabled,
        isTimeDisabled,
        holidays,
        workdays,
        ...inputProps
    } = props;

    const internalInputRef = useRef(null);

    useImperativeHandle(forwardedRef, () => internalInputRef.current);

    const pickerRef = useAnsDateTimePicker(internalInputRef, {
        mode,
        locale,
        dateFormat,
        firstDayOfWeek,
        minDate,
        maxDate,
        minTime,
        maxTime,
        allowedRanges,
        isDateDisabled,
        isTimeDisabled,
        holidays,
        workdays,
        defaultValue: value !== undefined ? value : defaultValue,
        onChange
    });

    // Synchronization of the controlled value when it is changed from the outside.
    useEffect(() => {
        const picker = pickerRef.current;
        if (picker && value !== undefined && picker.getValue() !== value) {
            picker.setValue(value, false);
        }
    }, [value, pickerRef]);

    return React.createElement('input', {
        ref: internalInputRef,
        type: 'text',
        ...inputProps
    });
});

export default AnsDatePicker;
