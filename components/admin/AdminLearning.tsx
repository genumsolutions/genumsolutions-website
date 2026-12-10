"use client";

import { useEffect, useState } from "react";
import { LoadingRow, PanelCard } from "./admin-helpers";
import AdminRows from "./AdminRows";
import type { RowItem } from "./AdminRows";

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
      <PanelCard>
        <h2 className="font-display text-xl font-bold text-ink">Training programs</h2>
        <p className="mt-1 text-sm text-muted">Shown on the Learning page and app home.</p>
        <div className="mt-4">
          <AdminRows
            kind="training"
            rows={programs}
            onChange={setPrograms}
            caption="Training programs"
            hint="Windo training shows on the app home + website pages."
            canDelete={canDelete}
            setMessage={setMessage}
          />
        </div>
      </PanelCard>

      <PanelCard>
        <h2 className="font-display text-xl font-bold text-ink">Pilot cost lines</h2>
        <p className="mt-1 text-sm text-muted">Running costs shown on the app home screen.</p>
        <div className="mt-4">
          <AdminRows
            kind="pilot"
            rows={pilots}
            onChange={setPilots}
            caption="Pilot cost lines"
            hint="Running costs shown on the app home screen."
            canDelete={canDelete}
            setMessage={setMessage}
          />
        </div>
      </PanelCard>

      <PanelCard>
        <h2 className="font-display text-xl font-bold text-ink">Curriculum highlights</h2>
        <p className="mt-1 text-sm text-muted">Age-band skills for the app home screen.</p>
        <div className="mt-4">
          <AdminRows
            kind="curriculum"
            rows={curricula}
            onChange={setCurricula}
            caption="Curriculum highlights"
            hint="Age-band skills for the app home screen."
            canDelete={canDelete}
            setMessage={setMessage}
          />
        </div>
      </PanelCard>
    </div>
  );
}
