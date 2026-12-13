"use client";

import { useI18n } from "../i18n/provider.tsx";
import { useState } from "react";
import { ChevronRight, ExternalLink, FolderOpen, RefreshCw, Shield } from "lucide-react";
import { usePlugins } from "@/components/plugins";
import type { FrontendPlugin } from "@/components/plugin-manager";
import { Button } from "@/components/ui/button";
import { SettingsRow, SettingsSection } from "./controls";
import { PluginEnableControls } from "./plugin-enable-controls";
import { CatalogOperationStatus, CommunityPluginBrowser } from "./community-plugin-browser";
import { communitySource } from "@/src/core";

export const PLUGIN_TRUST_WARNING = "Community plugins run unreviewed third-party code. They are not sandboxed and can read or change local files, including your chats and credentials, and make network requests.";

export function PluginsSection({ onOpenSettings, origin = "community" }: { onOpenSettings?: (pluginId: string) => void; origin?: "core" | "community" }) {
	const { t: tr } = useI18n();
	const { manager, snapshot } = usePlugins();
	const core = origin === "core";
	const allowed = snapshot.communityEnabled === true;
	const modeBusy = snapshot.loading || snapshot.communityChanging || (!allowed && (snapshot.refreshing || snapshot.plugins.some(plugin => plugin.busy)));
	const plugins = snapshot.plugins.filter(plugin => plugin.info.origin === origin);
	const installed = snapshot.loading ? <p role="status" className="text-xs text-muted-foreground">{tr("preferences.loadingPlugins")}</p>
		: plugins.length === 0 ? <p className="text-xs text-muted-foreground">{core ? tr("preferences.noCorePluginsAvailable") : tr("preferences.noCommunityPluginsInstalled")}</p>
			: plugins.map(plugin => <PluginRow key={plugin.info.id} plugin={plugin} onSettings={() => onOpenSettings?.(plugin.info.id)} />);
	return <SettingsSection title={core ? tr("preferences.corePlugins") : tr("preferences.communityPlugins")} testid={core ? "section-core-plugins" : "section-plugins"}>
		{snapshot.error && snapshot.error !== snapshot.communityModeError && <p role="alert" className="text-xs text-destructive">{snapshot.error}</p>}
		{core ? installed : <div className="flex flex-col gap-3 [&>*:not(:last-child)]:border-b [&>*:not(:last-child)]:border-border/60 [&>*:not(:last-child)]:pb-4">
			<div>
				<div className={allowed ? undefined : "rounded-lg border border-border bg-muted/25 p-4"}>
					<PluginSettingsAction
						label={<span className="flex items-center gap-2">{!allowed && <Shield aria-hidden="true" className="size-4 text-muted-foreground" />}{tr("preferences.restrictedMode")}</span>}
						hint={allowed ? tr("preferences.turnOffCommunityPluginsWithout") : tr("preferences.communityPluginsAreOff")}>
						<Button variant={allowed ? "outline" : "default"} type="button" disabled={!manager || modeBusy} onClick={() => void manager?.setCommunityEnabled(!allowed)}>
							{allowed ? tr("preferences.turnOnRestrictedMode") : tr("preferences.exitRestrictedMode")}
						</Button>
					</PluginSettingsAction>
					{!allowed && <div className="mt-3 space-y-1 border-t border-border/60 pt-3 font-prose text-sm leading-relaxed text-muted-foreground">
						<p>{tr("preferences.communityPluginsRunUnreviewedThird")}</p>
						<p>{tr("preferences.exitingRestrictedModeResumesAny")}</p>
					</div>}
				</div>
				{snapshot.communityModeError && <div role="alert" className="mt-2 space-y-2 text-xs text-destructive"><p>{snapshot.communityModeError}</p><Button variant="outline" size="sm" disabled={!manager || snapshot.communityChanging} onClick={() => void manager?.setCommunityEnabled(false)}>{tr("preferences.retrySavingRestrictedMode")}</Button></div>}
				{(!allowed || snapshot.communityChanging) && snapshot.catalogOperation?.phase !== "success" && <CatalogOperationStatus operation={snapshot.catalogOperation} />}
			</div>
			{allowed && !snapshot.communityChanging && <BrowseControl onOpenSettings={onOpenSettings} />}
			<div className="space-y-3" data-testid="plugin-authoring-help">
				<h3 className="text-xs uppercase tracking-widest text-muted-foreground">{tr("preferences.buildAPlugin")}</h3>
				<PluginSettingsAction label={tr("preferences.authoringSkill")} hint={tr("preferences.downloadTheAuthoringSkillFor")}>
					<Button variant="outline" size="sm" asChild><a href="/plugin-authoring/learnharness-plugins.zip" download={`learnharness-plugins-${process.env.LH_VERSION ?? "authoring"}.zip`} data-testid="download-plugin-authoring">{tr("preferences.downloadAuthoringSkill")}</a></Button>
				</PluginSettingsAction>
				{allowed && <details data-testid="plugin-install-help" className="group font-prose text-sm text-muted-foreground">
					<summary className="flex w-fit cursor-pointer list-none items-center gap-1 hover:text-foreground [&::-webkit-details-marker]:hidden"><ChevronRight aria-hidden="true" className="size-3 transition-transform group-open:rotate-90" /> {tr("preferences.manualInstallation")}</summary>
					<ol className="mt-2 list-decimal space-y-2 pl-5">
						<li>{tr("preferences.useTheFolderButtonNext")} <code>plugins/</code> {tr("preferences.insideYourLearnharnessDataFolder")}</li>
						<li>{tr("preferences.copyOrCloneThePlugin")} <code>dist/manifest.json</code>{tr("preferences.followTheProjectSBuild")}</li>
						<li>{tr("preferences.refreshInstalledPluginsThenEnable")}</li>
						<li>{tr("preferences.restartLearnharnessAfterChangingLoaded")} <code>data/</code> {tr("preferences.whenUpdating")}</li>
					</ol>
				</details>}
			</div>
			{allowed && !snapshot.communityChanging && <InstalledCommunityPlugins>{installed}</InstalledCommunityPlugins>}
		</div>}
	</SettingsSection>;
}

function PluginSettingsAction({ label, hint, children }: { label: React.ReactNode; hint: string; children: React.ReactNode }) {
	return <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<div className="min-w-0 font-prose">
			<div className="text-base font-semibold">{label}</div>
			<p className="text-sm text-muted-foreground">{hint}</p>
		</div>
		{children}
	</div>;
}

function InstalledCommunityPlugins({ children }: { children: React.ReactNode }) {
	const { t: tr } = useI18n();
	const { manager, snapshot } = usePlugins();
	const openFolder = window.lh?.openPluginsFolder;
	const [folderError, setFolderError] = useState(false);
	return <div className="space-y-3" data-testid="group-installed-plugins">
		<div className="flex items-center justify-between gap-2">
			<h3 className="text-xs uppercase tracking-widest text-muted-foreground">{tr("preferences.installedPlugins")}</h3>
			<div className="flex items-center gap-1">
				<Button variant="ghost" size="icon-sm" aria-label={tr("preferences.refreshPlugins")} title={tr("preferences.refreshPlugins")} aria-busy={snapshot.refreshing}
					disabled={!manager || snapshot.refreshing || snapshot.plugins.some(plugin => plugin.busy)} onClick={() => void manager?.refresh()}>
					<RefreshCw aria-hidden="true" className={snapshot.refreshing ? "animate-spin" : undefined} />
				</Button>
				{openFolder && <Button variant="ghost" size="icon-sm" aria-label={tr("preferences.openPluginsFolder")} title={tr("preferences.openPluginsFolder")} onClick={() => {
					setFolderError(false);
					void openFolder().catch(() => setFolderError(true));
				}}><FolderOpen aria-hidden="true" /></Button>}
			</div>
		</div>
		{folderError && <p role="alert" className="font-prose text-sm text-destructive">{tr("preferences.couldNotOpenThePlugins")}</p>}
		{snapshot.conflicts.map(conflict => <p role="alert" key={conflict.id} className="break-words font-prose text-sm text-destructive">{conflict.error}</p>)}
		{children}
	</div>;
}

// Off removes this subtree, including the open intent, even when the change
// originated in another window. Operation status lives in the window manager.
function BrowseControl({ onOpenSettings }: { onOpenSettings?: (pluginId: string) => void }) {
	const { t: tr } = useI18n();
	const { manager, snapshot } = usePlugins();
	const [open, setOpen] = useState(false);
	return <div className="space-y-3">
		<PluginSettingsAction label={tr("preferences.communityCatalog")} hint={tr("preferences.findAndInstallPluginsMade")}>
			<Button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>{tr("preferences.browse")}</Button>
		</PluginSettingsAction>
		{open ? <CommunityPluginBrowser onClose={() => setOpen(false)} operation={snapshot.catalogOperation} onInstall={offer => void manager?.installFromCatalog(offer)} onUninstall={plugin => void manager?.uninstallFromCatalog(plugin.info)} onOpenSettings={id => { setOpen(false); onOpenSettings?.(id); }} />
			: <CatalogOperationStatus operation={snapshot.catalogOperation} />}
	</div>;
}

function PluginRow({ plugin, onSettings }: { plugin: FrontendPlugin; onSettings: () => void }) {
	const { t: tr } = useI18n();
	const { info } = plugin;
	const { manager, snapshot } = usePlugins();
	const name = info.manifest?.name ?? info.id;
	const community = info.origin === "community";
	const status = plugin.busy ? tr("preferences.saving") : plugin.phase === "loading" ? tr("preferences.loading") : undefined;
	const controls = <div className="flex shrink-0 items-center gap-2">
		{community && info.repository && <Button asChild variant="ghost" size="icon-sm">
			<a href={communitySource(info.repository)} target="_blank" rel="noreferrer" aria-label={tr("preferences.catalogSourceForNameSource", { name, source: info.repository })} title={info.repository}><ExternalLink aria-hidden="true" /></a>
		</Button>}
		{community && info.repository && <Button variant="outline" size="sm" aria-label={tr("preferences.uninstallName", { name })} title={info.enabled ? tr("preferences.disableThePluginBeforeUninstalling") : tr("preferences.uninstallTheBuildAndKeep")} disabled={!manager || !snapshot.catalogUninstallableIds?.includes(info.id) || snapshot.catalogOperation?.phase === "pending" || plugin.busy} onClick={() => void manager?.uninstallFromCatalog(info)}>{tr("preferences.uninstall")}</Button>}
		<PluginEnableControls plugin={plugin} onSettings={onSettings} />
	</div>;
	const descriptions = {
		"coding-questions": "preferences.aboutCodingQuestions",
		"drawing-pad": "preferences.aboutDrawingPad",
		"flashcards": "preferences.aboutFlashcards",
		"rich-code-blocks": "preferences.aboutRichCodeBlocks",
	} as const;
	const description = !community && Object.hasOwn(descriptions, info.id)
		? tr(descriptions[info.id as keyof typeof descriptions])
		: info.manifest?.description;
	return <div className="border-t border-border/60 pt-3" data-testid={`plugin-${info.id}`}>
		{community ? <div className="flex items-start justify-between gap-4">
			<div className="min-w-0 font-prose">
				<div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 break-words" data-testid="community-plugin-metadata">
					<span className="text-base font-semibold">{name}</span>
					{info.manifest && <span className="text-sm text-muted-foreground">v{info.manifest.version}</span>}
					{info.manifest?.author && <span className="text-sm text-muted-foreground">{info.manifest.author}</span>}
				</div>
				{description && <p className="mt-0.5 break-words text-sm text-muted-foreground">{description}</p>}
				{status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
			</div>
			{controls}
		</div> : <>
			<SettingsRow label={name} hint={plugin.busy ? tr("preferences.saving") : plugin.error ? tr("preferences.error") : status ?? (info.enabled ? tr("preferences.enabled") : tr("preferences.disabled"))}>{controls}</SettingsRow>
			{description && <p className="mt-1 font-prose text-sm text-muted-foreground">{description}</p>}
		</>}
		{plugin.error && <p role="alert" className="mt-2 break-words text-xs text-destructive">{plugin.error}</p>}
	</div>;
}
