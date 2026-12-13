"use client";

import { useI18n } from "../i18n/provider.tsx";
import type { FrontendPlugin } from "@/components/plugin-manager";
import { PluginMountPoint } from "@/components/plugins";
import { PluginSettingsRows } from "@/components/plugin-ui-host";
import { SettingsSection } from "./controls";

/** Plugin persistence belongs to the registration; the host only presents it. */
export function PluginSettingsPage({ plugin }: { plugin: FrontendPlugin }) {
	const { t: tr } = useI18n();
	const { info, settings } = plugin;
	const name = info.manifest?.name ?? info.id;
	return <SettingsSection title={name} testid={`section-plugin-${info.id}`}>
		{plugin.error && <p role="alert" className="break-words text-xs text-destructive">{plugin.error}</p>}
		{plugin.phase === "loading" ? <p role="status" className="text-xs text-muted-foreground">{tr("preferences.loadingPluginSettings")}</p>
			: plugin.phase === "error" ? !plugin.error && <p role="alert" className="text-xs text-destructive">{tr("preferences.pluginSettingsCouldNotBe")}</p>
				: !settings ? <p className="text-xs text-muted-foreground">{tr("preferences.noSettingsAvailable")}</p>
					: typeof settings === "function" ? <PluginMountPoint pluginId={info.id} mount={settings} label={tr("preferences.nameSettings", { name })} />
						: <PluginSettingsRows schema={settings} />}
	</SettingsSection>;
}
