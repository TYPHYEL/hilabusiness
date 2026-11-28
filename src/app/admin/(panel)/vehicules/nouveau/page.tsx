import VehicleForm, { EMPTY_VEHICLE } from "../VehicleForm";
import { createVehicle } from "../actions";

export default function NewVehiclePage() {
  return (
    <div className="max-w-5xl">
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-ink">Ajouter un véhicule</h1>
      <VehicleForm action={createVehicle} initial={EMPTY_VEHICLE} submitLabel="Créer le véhicule" />
    </div>
  );
}
