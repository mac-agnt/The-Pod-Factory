import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Inbox({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Inbox" sub={"Tab: " + tab} />
    </PodPage>
  );
}
