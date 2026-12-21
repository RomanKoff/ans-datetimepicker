import AnsDateTimePicker from 'ans-datetimepicker';

const instances = new WeakMap();

export function init(element, dotNetRef, options = {}) {
    if (!element) return;
    dispose(element);

    const picker = new AnsDateTimePicker(element, {
        ...options,
        onChange: (isoValue, displayValue) => {
            if (dotNetRef) {
                dotNetRef.invokeMethodAsync('HandlePickerChanged', isoValue, displayValue);
            }
        }
    });

    instances.set(element, picker);
}

export function setValue(element, isoValue) {
    const picker = instances.get(element);
    if (!picker) return;

    const normalized = isoValue ?? '';
    if (picker.getValue() !== normalized) {
        picker.setValue(normalized, false);
    }
}

export function open(element) {
    instances.get(element)?.open?.();
}

export function close(element) {
    instances.get(element)?.close?.();
}

export function dispose(element) {
    const picker = instances.get(element);
    if (picker) {
        picker.destroy();
        instances.delete(element);
    }
}
