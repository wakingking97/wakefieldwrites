import type { Metadata } from "next";
import { createClient } from "@/lib/supabase-server";
import { parseSiteSettings, THEME_NONE } from "@/lib/siteSettings";
import { THEMES, isKnownThemeId } from "@/components/seasonal/registry";
import {
  SETTINGS_BADGE_HEADING,
  SETTINGS_BADGE_HELP,
  SETTINGS_BADGE_OFF,
  SETTINGS_BADGE_ON,
  SETTINGS_BADGE_TURN_OFF,
  SETTINGS_BADGE_TURN_ON,
  SETTINGS_HEADING,
  SETTINGS_READ_ERROR,
  SETTINGS_SALE_BADGE_HEADING,
  SETTINGS_SALE_BADGE_HELP,
  SETTINGS_THEME_HEADING,
  SETTINGS_THEME_HELP,
  SETTINGS_THEME_SAVE,
  THEME_OFF_LABEL,
} from "@/lib/seasonalCopy";
import { saveKindleBadge, saveSaleBadge, saveSiteTheme } from "./actions";

export const metadata: Metadata = { title: "Site settings" };

// One on/off switch: shows the current state and a button that flips it.
function SwitchForm({
  action,
  heading,
  help,
  on,
}: {
  action: (formData: FormData) => Promise<void>;
  heading: string;
  help: string;
  on: boolean;
}) {
  return (
    <form action={action} className="mt-6 rounded-lg border border-line bg-surface p-6">
      <h2 className="font-serif text-lg text-foreground">{heading}</h2>
      <p className="mt-1 text-sm leading-6 text-muted">{help}</p>
      <p className="mt-4 text-sm text-foreground">{on ? SETTINGS_BADGE_ON : SETTINGS_BADGE_OFF}</p>
      <input type="hidden" name="on" value={on ? "false" : "true"} />
      <button
        type="submit"
        className="mt-3 rounded-full border border-line px-5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent"
      >
        {on ? SETTINGS_BADGE_TURN_OFF : SETTINGS_BADGE_TURN_ON}
      </button>
    </form>
  );
}

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("key, value");
  const settings = parseSiteSettings(error ? null : data);
  // Mirrors the public site: an unknown stored id renders as Off.
  const current = isKnownThemeId(settings.siteTheme) ? settings.siteTheme : THEME_NONE;

  // Options come from the registry, so a new theme shows up here automatically.
  const options = [
    ...THEMES.map((t) => ({ id: t.id, label: t.adminLabel })),
    { id: THEME_NONE, label: THEME_OFF_LABEL },
  ];

  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-2xl text-foreground">{SETTINGS_HEADING}</h1>
      {error && <p className="mt-4 text-sm text-red-400">{SETTINGS_READ_ERROR}</p>}

      <form action={saveSiteTheme} className="mt-8 rounded-lg border border-line bg-surface p-6">
        <fieldset>
          <legend className="font-serif text-lg text-foreground">{SETTINGS_THEME_HEADING}</legend>
          <p className="mt-1 text-sm leading-6 text-muted">{SETTINGS_THEME_HELP}</p>
          <div className="mt-4 space-y-2">
            {options.map((o) => (
              <label key={o.id} className="flex items-center gap-3 text-sm text-foreground">
                <input
                  type="radio"
                  name="theme"
                  value={o.id}
                  defaultChecked={o.id === current}
                  className="accent-[var(--accent)]"
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="submit"
          className="mt-5 rounded-full bg-accent px-5 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90"
        >
          {SETTINGS_THEME_SAVE}
        </button>
      </form>

      <SwitchForm
        action={saveKindleBadge}
        heading={SETTINGS_BADGE_HEADING}
        help={SETTINGS_BADGE_HELP}
        on={settings.kindleBadge}
      />
      <SwitchForm
        action={saveSaleBadge}
        heading={SETTINGS_SALE_BADGE_HEADING}
        help={SETTINGS_SALE_BADGE_HELP}
        on={settings.saleBadge}
      />
    </div>
  );
}
