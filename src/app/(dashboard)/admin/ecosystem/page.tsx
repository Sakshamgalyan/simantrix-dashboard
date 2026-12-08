import EcosystemPage from "@/features/ecosystem/page";
import type { InfraHubTab } from "@/features/ecosystem/types";

const parseInfraTab = (raw?: string): InfraHubTab => {
  const val = (raw ?? "").toLowerCase();
  if (val === "realtime") return "realtime";
  if (val === "queues") return "queues";
  return "mesh";
};

const AdminEcosystemPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) => {
  const { tab } = await searchParams;
  return <EcosystemPage initialTab={parseInfraTab(tab)} />;
};

export default AdminEcosystemPage;
