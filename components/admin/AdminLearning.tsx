"use client";

import { useEffect, useState } from "react";
import { LoadingRow } from "./admin-helpers";
import AdminRows from "./AdminRows";
import type { RowItem } from "./AdminRows";

// AdminRows already renders its own card with the title, count, hint and the
// "+ New …" button, so this screen just stacks the three editors. Wrapping each
// one in another PanelCard printed every title twice ("Training programs" then
// "Training programs (4)") with the same sentence underneath.
export default function AdminLearning({
  setMessage,
  canDelete,
}: {
  setMessage: (msg: string) => void;
  canDelete: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [programs, setPrograms] = useState<RowItem[]>([]);
  const [pilots, setPilots] = useState<RowItem[]>([]);
  const [curricula, setCurricula] = useState<RowItem[]>([]);

  useEffect(() => {
    void fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((settings) => {
        setPrograms(settings.trainingPrograms ?? []);
        setPilots(settings.pilotCostLines ?? []);
        setCurricula(settings.curriculumHighlights ?? []);
      })
      .catch(() => setMessage("Could not load learning content."))
      .finally(() => setLoaded(true));
  }, [setMessage]);

  if (!loaded) {
    return (
      <div className="mt-4">
        <LoadingRow />
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-6">
      <AdminRows
        kind="training"
        rows={programs}
        onChange={setPrograms}
        caption="Training programs"
        hint="Shown on the Learning page and the app home."
        canDelete={canDelete}
        setMessage={setMessage}
      />

      <AdminRows
        kind="pilot"
        rows={pilots}
        onChange={setPilots}
        caption="Pilot cost lines"
        hint="Running costs shown on the app home screen."
        canDelete={canDelete}
        setMessage={setMessage}
      />

      <AdminRows
        kind="curriculum"
        rows={curricula}
        onChange={setCurricula}
        caption="Curriculum highlights"
        hint="Age-band skills for the app home screen. Add new highlights from the admin panel."
        canDelete={canDelete}
        setMessage={setMessage}
      />
    </div>
  );
}
