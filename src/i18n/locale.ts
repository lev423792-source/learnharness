export type Locale = "en" | "ru";
export const localeCookie = "lh_ui_locale";

export function resolveLocale(saved: string | undefined, system: string | null | undefined): Locale {
	if (saved === "en" || saved === "ru") return saved;
	// Desktop supplies one OS locale. In a browser use the highest-weight
	// preference, even if unsupported (e.g. German with Russian second).
	let best = 0;
	let locale: Locale = "en";
	for (const item of system?.split(",") ?? []) {
		const [tag, weight = "1"] = item.trim().split(/\s*;\s*q=/i);
		const q = Number(weight);
		if (!tag || !(q > best && q <= 1)) continue;
		best = q;
		locale = /^ru(?:[-_][a-z0-9]{1,8})*$/i.test(tag) ? "ru" : "en";
	}
	return locale;
}
