import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Marketing({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Marketing" sub={"Tab: " + tab} />
    </PodPage>
  );
}
