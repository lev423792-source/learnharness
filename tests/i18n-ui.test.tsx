import React from "react";
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { I18nProvider } from "../components/i18n/provider.tsx";
import { LanguageSelector } from "../components/i18n/language-selector.tsx";

(globalThis as Record<string, unknown>).React = React;

test("server render shows the selected language on first paint", () => {
	const html = renderToStaticMarkup(<I18nProvider initialLocale="ru"><LanguageSelector /></I18nProvider>);
	assert.match(html, /Язык интерфейса/);
	assert.match(html, /value="ru" selected/);
});

test("switching updates labels, document and cookie without remounting", () => {
	const dom = parseHTML('<html lang="en"><body></body></html>');
	Object.assign(globalThis, { window: dom.window, document: dom.document });
	const host = document.createElement("div");
	document.body.append(host);
	const root = createRoot(host);
	try {
		flushSync(() => root.render(<I18nProvider initialLocale="en"><LanguageSelector /></I18nProvider>));
		const select = host.querySelector("select")!;
		for (const [locale, label] of [["ru", "Язык интерфейса"], ["en", "Interface language"]] as const) {
			// linkedom exposes a getter-only select.value.
			Object.defineProperty(select, "value", { configurable: true, value: locale });
			flushSync(() => select.dispatchEvent(new dom.window.Event("change", { bubbles: true })));
			assert.equal(host.querySelector("select"), select);
			assert.ok(host.textContent?.includes(label));
			assert.equal(document.documentElement.lang, locale);
			assert.ok(document.cookie.startsWith(`lh_ui_locale=${locale};`));
		}
	} finally {
		root.unmount();
	}
});
