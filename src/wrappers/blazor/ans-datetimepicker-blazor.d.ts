import { DtpOptions } from '../../../types/index';

export interface DotNetObjectReference {
    invokeMethodAsync<T = unknown>(methodIdentifier: string, ...args: unknown[]): Promise<T>;
}

export function init(
    element: HTMLElement,
    dotNetRef: DotNetObjectReference | null,
    options?: Omit<DtpOptions, 'onChange'>
): void;

export function setValue(element: HTMLElement, isoValue: string | null): void;
export function open(element: HTMLElement): void;
export function close(element: HTMLElement): void;
export function dispose(element: HTMLElement): void;
