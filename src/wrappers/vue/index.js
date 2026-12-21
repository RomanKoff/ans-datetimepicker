import { defineComponent, ref, onMounted, onBeforeUnmount, watch, h } from 'vue';
import AnsDateTimePicker from 'ans-datetimepicker';

export const AnsDatePicker = defineComponent({
    name: 'AnsDatePicker',
    inheritAttrs: false,
    props: {
        modelValue: { type: String, default: '' },
        mode: { type: String, default: 'date' },
        locale: { type: [String, Object], default: undefined },
        dateFormat: { type: String, default: undefined },
        firstDayOfWeek: { type: Number, default: undefined },
        minDate: { type: [String, Date], default: undefined },
        maxDate: { type: [String, Date], default: undefined },
        minTime: { type: String, default: undefined },
        maxTime: { type: String, default: undefined },
        allowedRanges: { type: Array, default: undefined },
        isDateDisabled: { type: Function, default: undefined },
        isTimeDisabled: { type: Function, default: undefined },
        holidays: { type: Array, default: undefined },
        workdays: { type: Array, default: undefined }
    },
    emits: ['update:modelValue', 'change'],
    setup(props, { emit, attrs, expose }) {
        const inputEl = ref(null);
        let picker = null;

        onMounted(() => {
            if (!inputEl.value) return;

            picker = new AnsDateTimePicker(inputEl.value, {
                mode: props.mode,
                locale: props.locale,
                dateFormat: props.dateFormat,
                firstDayOfWeek: props.firstDayOfWeek,
                minDate: props.minDate,
                maxDate: props.maxDate,
                minTime: props.minTime,
                maxTime: props.maxTime,
                allowedRanges: props.allowedRanges,
                isDateDisabled: props.isDateDisabled,
                isTimeDisabled: props.isTimeDisabled,
                holidays: props.holidays,
                workdays: props.workdays,
                defaultValue: props.modelValue,
                onChange: (isoValue, displayValue, instance) => {
                    emit('update:modelValue', isoValue);
                    emit('change', { isoValue, displayValue, instance });
                }
            });
        });

        watch(
            () => props.modelValue,
            (newVal) => {
                const normalized = newVal ?? '';
                if (picker && picker.getValue() !== normalized) {
                    picker.setValue(normalized, false);
                }
            }
        );

        onBeforeUnmount(() => {
            picker?.destroy();
            picker = null;
        });

        expose({
            getPicker: () => picker,
            input: inputEl
        });

        return () => h('input', { ref: inputEl, type: 'text', ...attrs });
    }
});

export default AnsDatePicker;
