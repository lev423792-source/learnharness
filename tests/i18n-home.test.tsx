import React from "react";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../components/i18n/provider.tsx";
import { KnowledgeSummary } from "../components/minimal-home.tsx";
import { NodePickerControl } from "../components/composer-actions.tsx";

(globalThis as Record<string, unknown>).React = React;

test("home summary and practice picker use the active language and plural forms", () => {
	const render = (locale: "ru" | "en") => renderToStaticMarkup(
		<I18nProvider initialLocale={locale}>
			<KnowledgeSummary propositions={21} chains={2} teachSessions={5} practiceSessions={11} importedNotes={1} />
			<NodePickerControl count={22} />
		</I18nProvider>,
	);
	const ru = render("ru");
	for (const text of ["21 утверждение", "2 цепочки", "5 учебных сессий", "11 практических сессий",
		"1 импортированная заметка", "Выбрано 22 узла", "Сбросить"]) assert.ok(ru.includes(text), text);
	assert.match(render("en"), /22 nodes selected/);
});
