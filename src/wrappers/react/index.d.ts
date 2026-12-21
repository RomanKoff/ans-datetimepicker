import * as React from 'react';
import AnsDateTimePicker, { DtpOptions } from '../../../types/index';

export interface AnsDatePickerProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange'>,
    Omit<DtpOptions, 'defaultValue' | 'onChange'> {
    value?: string;
    defaultValue?: string;
    onChange?: (isoValue: string, displayValue: string, instance: AnsDateTimePicker) => void;
}

export function useAnsDateTimePicker(
    inputRef: React.RefObject<HTMLInputElement | null>,
    options?: DtpOptions
): React.RefObject<AnsDateTimePicker | null>;

export const AnsDatePicker: React.ForwardRefExoticComponent<
    AnsDatePickerProps & React.RefAttributes<HTMLInputElement>
>;

export default AnsDatePicker;
