import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Design({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Design" sub={"Tab: " + tab} />
    </PodPage>
  );
}
