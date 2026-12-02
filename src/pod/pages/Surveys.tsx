import { PageHead } from "../../components/ui";
import { PodPage } from "../kit";

export default function Surveys({ tab }: { tab: string; setTab: (t: string) => void }) {
  return (
    <PodPage>
      <PageHead title="Surveys" sub={"Tab: " + tab} />
    </PodPage>
  );
}
