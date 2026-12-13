"use client";

import { createTranslator } from "@/src/core";
import { useI18n } from "../i18n/provider.tsx";
import type { CacheRetention } from "@earendil-works/pi-ai";

const OPTIONS = [
	{ value: undefined, compact: "preferences.defaultLabel", label: "preferences.piDefault", description: "preferences.leaveTheOptionUnsetPi" },
	{ value: "none", compact: "preferences.notRequested", label: "preferences.donTRequestCaching", description: "preferences.passPiSNativeNone" },
	{ value: "short", compact: "preferences.short", label: "preferences.shortRetention", description: "preferences.passPiSNativeShort" },
	{ value: "long", compact: "preferences.long", label: "preferences.longRetention", description: "preferences.passPiSNativeLong" },
] as const;

export function cacheRetentionLabel(value: CacheRetention | undefined, tr = createTranslator("en")): string {
	return tr("preferences.cacheDuration", { duration: tr(OPTIONS.find((option) => option.value === value)!.compact) });
}

export function CacheRetentionMenu({ value, onPick }: {
	value: CacheRetention | undefined;
	onPick: (value: CacheRetention | undefined) => void;
}) {
	const { t: tr } = useI18n();
	return <>
		<div className="border-b border-border px-2 pb-2">
			<p className="text-card-foreground">{tr("preferences.cacheRetention")}</p>
			<p className="mt-1 text-muted-foreground">{tr("preferences.controlsTheCacheRetentionPreference")}</p>
		</div>
		{OPTIONS.map((option) => <button
			key={option.value ?? "default"}
			type="button"
			data-testid={`cache-retention-option-${option.value ?? "default"}`}
			aria-pressed={value === option.value}
			onClick={() => onPick(option.value)}
			className={`rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted ${value === option.value ? "bg-muted/60" : ""}`}
		>
			<span className="flex justify-between gap-2 text-card-foreground"><span>{tr(option.label)}</span>{value === option.value && <span aria-hidden>✓</span>}</span>
			<span className="mt-1 block text-muted-foreground">{tr(option.description)}</span>
		</button>)}
	</>;
}
