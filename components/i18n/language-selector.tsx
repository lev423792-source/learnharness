"use client";

import { useI18n } from "./provider.tsx";

export function LanguageSelector() {
	const { locale, setLocale, t } = useI18n();
	return (
		<label className="flex items-center justify-between gap-4 py-3 text-sm">
			{t("settings.language")}
			<select
				className="rounded-md border border-border bg-background px-2 py-1 text-foreground"
				value={locale}
				onChange={({ currentTarget: { value } }) => {
					if (value === "ru" || value === "en") setLocale(value);
				}}
			>
				<option lang="ru" value="ru">Русский</option>
				<option lang="en" value="en">English</option>
			</select>
		</label>
	);
}
