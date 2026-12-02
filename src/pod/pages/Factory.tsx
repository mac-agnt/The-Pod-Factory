import { useEffect, useState } from "react";
import { Btn, PageHead } from "../../components/ui";
import { act, usePod } from "../store";
import { PodPage } from "../kit";
import type { Id } from "../types";
import { STATION_NOTE, isLate, onLine } from "../factory/model";
import { FloorMap, LineBoard } from "../factory/Board";
import { Schedule } from "../factory/Schedule";
import { Quality, UnitsTable } from "../factory/Units";
import { JobCardDrawer } from "../factory/JobCard";
import { Scanner } from "../factory/Scanner";
import "../factory/factory.css";

const TITLES: Record<string, string> = {
  line: "Live production board", floor: "Factory floor", schedule: "Scheduling and capacity", units: "Units", quality: "Quality",
};

export default function Factory({ tab }: { tab: string; setTab: (t: string) => void }) {
  const s = usePod();
  const [unit, setUnit] = useState<Id | null>(null);
  const [scan, setScan] = useState(false);
  const t = TITLES[tab] ? tab : "line";

  // Another workspace can ask to open a unit's job card: act.focus("Factory", unitId).
  useEffect(() => {
    const f = s.focus;
    if (f && f.page === "Factory" && f.id && s.units.some((u) => u.id === f.id)) { setUnit(f.id); act.focus("", undefined); }
  }, [s.focus, s.units]);

  const line = onLine(s);
  const held = line.filter((u) => u.status === "blocked" || u.status === "qc_hold").length;
  const late = line.filter(isLate).length;
  const ready = line.filter((u) => u.status === "ready").length;

  return (
    <PodPage>
      <PageHead
        title={TITLES[t]}
        sub={line.length + " units on the line · " + held + " blocked or held · " + late + " running late · " + ready + " ready to dispatch"}
        actions={<Btn variant="primary" onClick={() => setScan(true)}>Scan unit</Btn>}
      />
      <p className="fx-note">{STATION_NOTE}</p>
      {t === "line" && <LineBoard onOpen={setUnit} />}
      {t === "floor" && <FloorMap onOpen={setUnit} />}
      {t === "schedule" && <Schedule onOpen={setUnit} />}
      {t === "units" && <UnitsTable onOpen={setUnit} />}
      {t === "quality" && <Quality onOpen={setUnit} />}
      <JobCardDrawer unitId={unit} onClose={() => setUnit(null)} />
      <Scanner open={scan} onClose={() => setScan(false)} onFound={(id) => { setScan(false); setUnit(id); }} />
    </PodPage>
  );
}
