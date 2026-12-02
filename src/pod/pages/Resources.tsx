import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Resources({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Resources" sub={"Tab: " + tab} />
    </PodPage>
  );
}
