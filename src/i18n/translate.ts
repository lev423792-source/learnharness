import { preferences as ruPreferences } from "./locales/ru/preferences.ts";
import { preferences as enPreferences } from "./locales/en/preferences.ts";
import { controls as ruControls } from "./locales/ru/controls.ts";
import { controls as enControls } from "./locales/en/controls.ts";
import { activity as ruActivity } from "./locales/ru/activity.ts";
import { activity as enActivity } from "./locales/en/activity.ts";
import { deletion as ruDeletion } from "./locales/ru/deletion.ts";
import { deletion as enDeletion } from "./locales/en/deletion.ts";
import { sidebar as ruSidebar } from "./locales/ru/sidebar.ts";
import { sidebar as enSidebar } from "./locales/en/sidebar.ts";
import { home as ruHome } from "./locales/ru/home.ts";
import { home as enHome } from "./locales/en/home.ts";
import { settings as ruSettings } from "./locales/ru/settings.ts";
import { settings as enSettings } from "./locales/en/settings.ts";
import type { Locale } from "./locale.ts";
import type { ArgumentsFor, Forms, TranslationOf } from "./types.ts";
import { common as enCommon } from "./locales/en/common.ts";
import { common as ruCommon } from "./locales/ru/common.ts";
import { formatNumber } from "./format.ts";

export const en = { ...enPreferences, ...enCommon, ...enSettings, ...enControls, ...enActivity, ...enDeletion, ...enSidebar, ...enHome };
export const ru = { ...ruPreferences, ...ruCommon, ...ruSettings, ...ruControls, ...ruActivity, ...ruDeletion, ...ruSidebar, ...ruHome } satisfies TranslationOf<typeof en>;
export type MessageKey = keyof typeof en;

export function createTranslator(locale: Locale, translations: Partial<TranslationOf<typeof en>> = ru) {
	const plurals = new Intl.PluralRules(locale);
	return function t<K extends MessageKey>(key: K, ...args: ArgumentsFor<(typeof en)[K]>): string {
		const values: Record<string, string | number> = args[0] ?? {};
		const translated = locale === "ru" && translations[key];
		const message: string | Forms = translated || en[key];
		let text: string;
		if (typeof message === "string") {
			text = message;
		} else {
			const rules = translated || locale === "en" ? plurals : new Intl.PluralRules("en");
			const category = rules.select(Number(values.count));
			text = message[category] || message.other;
		}
		return text.replace(/\{(\w+)\}/g, (token, name: string) => {
			const value = values[name];
			return typeof value === "number" ? formatNumber(locale, value) : value ?? token;
		});
	};
}
