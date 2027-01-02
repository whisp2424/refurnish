import { useAtomValue } from "@effect/atom-react";
import { msg } from "gt-react";

import { normalizeSearchText } from "~/lib/utils";
import { useClientSettings } from "~/hooks/useSettings";
import { useEnvironments } from "~/state/environments";
import { serverEnvironment } from "~/state/server";

const HIDDEN_SETTINGS_PHRASE = "i love slop";

export const hiddenSettingsTitle = msg("REALLY EARLY BE WARNED");

/** Settings search opens the hidden Labs section when the whole query is its phrase. */
export function isHiddenSettingsPhrase(query: string): boolean {
  return normalizeSearchText(query) === HIDDEN_SETTINGS_PHRASE;
}

export interface HiddenSettingsState {
  readonly hiddenSettingsUnlocked: boolean;
  readonly foldBackgroundUpdates: boolean;
  /** On for any connected environment. */
  readonly captainsEnabled: boolean;
}

/** True while a hidden setting is on. The section then stays, so there is a way to turn it off. */
export function hiddenSettingInUse(settings: HiddenSettingsState): boolean {
  return settings.foldBackgroundUpdates || settings.captainsEnabled;
}

export function hiddenSettingsVisible(settings: HiddenSettingsState): boolean {
  return settings.hiddenSettingsUnlocked || hiddenSettingInUse(settings);
}

export function useHiddenSettingsState(): HiddenSettingsState {
  const hiddenSettingsUnlocked = useClientSettings((settings) => settings.hiddenSettingsUnlocked);
  const foldBackgroundUpdates = useClientSettings((settings) => settings.foldBackgroundUpdates);
  const { environments } = useEnvironments();
  const captainsEnabled = environments.some(
    (environment) =>
      environment.connection.phase === "connected" &&
      environment.serverConfig?.settings.captainsEnabled === true,
  );
  return { hiddenSettingsUnlocked, foldBackgroundUpdates, captainsEnabled };
}

/** Keeps Tools search reachable for any connected environment with server config. */
export function useEnvironmentHasServerSettings(environmentId: string): boolean {
  return (
    useAtomValue(
      serverEnvironment.settingsValueAtom(
        environmentId as Parameters<typeof serverEnvironment.settingsValueAtom>[0],
      ),
    ) !== null
  );
}
