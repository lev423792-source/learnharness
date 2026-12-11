import type { Locale } from "./locale.ts";

export function formatNumber(locale: Locale, value: number, options?: Intl.NumberFormatOptions) {
	return new Intl.NumberFormat(locale, options).format(value);
}

export function formatDate(locale: Locale, value: Date | number, options?: Intl.DateTimeFormatOptions) {
	return new Intl.DateTimeFormat(locale, options).format(value);
}
