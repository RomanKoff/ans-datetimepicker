import { DefineComponent } from 'vue';
import AnsDateTimePicker, { DtpOptions } from '../../../types/index';

export interface AnsDatePickerVueProps extends Omit<DtpOptions, 'defaultValue' | 'onChange'> {
    modelValue?: string;
}

export interface AnsDatePickerChangePayload {
    isoValue: string;
    displayValue: string;
    instance: AnsDateTimePicker;
}

export declare const AnsDatePicker: DefineComponent<
    AnsDatePickerVueProps,
    {
        getPicker: () => AnsDateTimePicker | null;
        input: HTMLInputElement | null;
    },
    unknown,
    {},
    {},
    {},
    {},
    {
        'update:modelValue': (value: string) => void;
        'change': (payload: AnsDatePickerChangePayload) => void;
    }
>;

export default AnsDatePicker;
