import React from "react";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../components/i18n/provider.tsx";
import { createTranslator } from "../src/i18n/index.ts";
import { promptSegmentName } from "../components/settings/prompt-segment-row.tsx";
import { sectionedSegments } from "../components/settings/agent-section.tsx";
import { CacheRetentionMenu, cacheRetentionLabel } from "../components/settings/cache-retention-menu.tsx";
import { updateStatusText } from "../components/settings/update-settings.tsx";

(globalThis as Record<string, unknown>).React = React;
const ru = createTranslator("ru");

test("localized prompt sections preserve agent IDs, paths and custom text", () => {
	assert.equal(promptSegmentName("teacher/05-method.md", ru), "Методика");
	assert.equal(promptSegmentName("shared/10-new-topic.md", ru), "New topic");
	const segment = { path: "shared/rules.md", sourceText: "Keep API fields", overrideText: "Do not translate", enabled: true, shared: true };
	const view = { teacher: [segment], prober: [segment], practice: [] };
	const sections = sectionedSegments(view, ru);
	assert.deepEqual(sections.map(row => row.id), ["teacher", "prober", "practice", "shared"]);
	const { usageHint, ...stored } = sections[3]!.segments[0]!;
	assert.deepEqual(stored, segment);
	assert.equal(usageHint, "Используют: Преподаватель и Проверка знаний");
	assert.equal(sectionedSegments(view)[3]!.segments[0]!.usageHint, "Used by Teacher and Prober");
});

test("Russian cache menu keeps the selected Pi option and English fallback", () => {
	const html = renderToStaticMarkup(<I18nProvider initialLocale="ru">
		<CacheRetentionMenu value="short" onPick={() => {}} />
	</I18nProvider>);
	assert.match(html, /cache-retention-option-short" aria-pressed="true"/);
	assert.match(html, /Кратковременное хранение/);
	assert.equal(cacheRetentionLabel("short", ru), "Кэш: короткий");
	assert.equal(cacheRetentionLabel("short"), "Cache: short");
});

test("provider counts and update notifications retain numbers and version strings", () => {
	assert.deepEqual([1, 2, 5, 11, 21].map(count => ru("preferences.modelCount", { count })),
		["1 модель", "2 модели", "5 моделей", "11 моделей", "21 модель"]);
	const state = { status: "downloading", version: "0.8.0-ru.1", revision: 1 } as const;
	assert.equal(updateStatusText(state, ru), "Загрузка версии 0.8.0-ru.1…");
	assert.equal(updateStatusText(state), "Downloading version 0.8.0-ru.1…");
});
