"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { createTranslator, localeCookie, type Locale } from "@/src/core";

interface I18n {
	locale: Locale;
	setLocale: (locale: Locale) => void;
	t: ReturnType<typeof createTranslator>;
}

// Standalone component renders (including SSR tests) retain the original English UI.
const Context = createContext<I18n>({ locale: "en", setLocale: () => {}, t: createTranslator("en") });

export function I18nProvider({ initialLocale, children }: { initialLocale: Locale; children: ReactNode }) {
	const [locale, setCurrent] = useState(initialLocale);
	const value = useMemo<I18n>(() => ({
		locale,
		t: createTranslator(locale),
		setLocale(next) {
			document.cookie = `${localeCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
			document.documentElement.lang = next;
			setCurrent(next);
		},
	}), [locale]);
	return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useI18n() {
	return useContext(Context);
}
