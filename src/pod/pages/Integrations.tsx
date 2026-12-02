import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Integrations({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Integrations" sub={"Tab: " + tab} />
    </PodPage>
  );
}
