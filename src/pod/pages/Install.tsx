import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Install({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Install" sub={"Tab: " + tab} />
    </PodPage>
  );
}
