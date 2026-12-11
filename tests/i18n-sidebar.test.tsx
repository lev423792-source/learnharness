import React from "react";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../components/i18n/provider.tsx";
import { SessionRow, timeAgo } from "../components/sidebar.tsx";
import { folderDeleteCopy, DeleteSessionBody } from "../components/delete-session-dialog.tsx";
import { createTranslator } from "../src/core/index.ts";

(globalThis as Record<string, unknown>).React = React;
const ru = createTranslator("ru");

test("sidebar translates the status and accessible name without translating a session title", () => {
	const now = new Date();
	const iso = now.toISOString();
	const html = renderToStaticMarkup(
		<I18nProvider initialLocale="ru">
			<SessionRow active={false} onOpen={() => {}} chat={{
				id: "s1", title: "Practice", kind: "practice", createdAt: iso, updatedAt: iso,
				pendingQuestion: false, pendingProblem: true, phase: "teach", busy: false, compacting: false, messageCount: 1,
			}} />
		</I18nProvider>,
	);
	assert.match(html, />Practice</);
	assert.match(html, /aria-label="Практическая сессия"/);
	assert.match(html, /Задача ждёт решения · только что/);
	assert.equal(timeAgo(new Date(+now - 300000).toISOString(), now, ru), "5 мин назад");
});

test("Russian deletion copy distinguishes graph retention and note relocation", () => {
	const html = renderToStaticMarkup(
		<I18nProvider initialLocale="ru">
			<DeleteSessionBody chat={{ id: "s1", title: "Delete" }} traces={false} busy={false}
				failure={null} onTraces={() => {}} onClose={() => {}} onRun={() => {}} />
		</I18nProvider>,
	);
	assert.match(html, /Удалить сессию\?/);
	assert.match(html, /Данные в графе сохранятся/);
	assert.match(html, />Delete</);
	assert.doesNotMatch(html, /checked=""/);
	const copy = folderDeleteCopy({ sessions: 22, subfolders: 1, notes: 5, parentName: "Physics" }, ru);
	assert.match(copy.body, /22 сессии и 1 подпапка/);
	assert.match(copy.body, /5 файлов с импортированными заметками переместятся в папку «Physics»/);
});
