import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Finance({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Finance" sub={"Tab: " + tab} />
    </PodPage>
  );
}
