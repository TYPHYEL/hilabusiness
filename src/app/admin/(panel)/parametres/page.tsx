import { getSettings } from "@/lib/settings";
import SettingsForm from "./SettingsForm";

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-ink">Paramètres</h1>
      <SettingsForm s={s} />
    </div>
  );
}
