import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Factory({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Factory" sub={"Tab: " + tab} />
    </PodPage>
  );
}
