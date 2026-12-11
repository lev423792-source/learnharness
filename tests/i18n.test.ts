import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveLocale, formatDate, formatNumber } from "../src/i18n/index.ts";
import { createTranslator, en, ru, type MessageKey } from "../src/i18n/translate.ts";

test("explicit UI preference wins over desktop and browser defaults", () => {
	assert.equal(resolveLocale("en", "ru-RU"), "en");
	assert.equal(resolveLocale("ru", "en-US"), "ru");
	assert.equal(resolveLocale("invalid", "RU_ru"), "ru");
	assert.equal(resolveLocale(undefined, "en;q=0.4, ru-RU;q=0.9"), "ru");
	for (const tag of [null, "de-DE,ru;q=0.5", "ru;q=0", "russian", ""]) {
		assert.equal(resolveLocale(undefined, tag), "en");
	}
});

test("dictionaries match and all forms preserve placeholders", () => {
	const fields = (text: string) => text.match(/\{\w+\}/g)?.sort() ?? [];
	assert.deepEqual(Object.keys(ru).sort(), Object.keys(en).sort());
	for (const key of Object.keys(en) as MessageKey[]) {
		const source = en[key];
		const expected = fields(typeof source === "string" ? source : source.other);
		for (const [locale, message] of [["en", en[key]], ["ru", ru[key]]] as const) {
			if (typeof message !== "string") {
				for (const form of new Intl.PluralRules(locale).resolvedOptions().pluralCategories) {
					assert.ok(Object.hasOwn(message, form), key + " " + form);
				}
			}
			for (const text of typeof message === "string" ? [message] : Object.values(message)) {
				assert.ok(text.trim(), key);
				assert.deepEqual(fields(text), expected, key);
			}
		}
	}
});

test("Russian forms and English fallback use their own plural rules", () => {
	const t = createTranslator("ru");
	assert.equal(t("common.settings"), "Настройки");
	assert.deepEqual([1, 2, 5, 11, 21].map(count => t("common.sessions", { count })),
		["1 сессия", "2 сессии", "5 сессий", "11 сессий", "21 сессия"]);
	const fallback = createTranslator("ru", {});
	assert.equal(fallback("common.settings"), "Settings");
	assert.equal(fallback("common.sessions", { count: 21 }), "21 sessions");
	assert.equal(createTranslator("en")("common.sessions", { count: 1 }), "1 session");
});

test("formatters use the requested locale", () => {
	assert.equal(formatNumber("ru", 1.5), "1,5");
	assert.equal(formatDate("en", 0, { year: "numeric", timeZone: "UTC" }), "1970");
});
