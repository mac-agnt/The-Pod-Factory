import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Sales({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Sales" sub={"Tab: " + tab} />
    </PodPage>
  );
}
