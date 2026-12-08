import UsersPage from "@/features/users/page";
import type { UsersHubTab } from "@/features/users/types/state";

const parseUsersTab = (raw?: string): UsersHubTab => {
  const val = (raw ?? "").toLowerCase();
  if (val === "invitations") return "invitations";
  if (val === "departments") return "departments";
  if (val === "roles") return "roles";
  return "members";
};

const OrganizationUsersRoutePage = async ({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) => {
  const { tab } = await searchParams;
  return <UsersPage initialTab={parseUsersTab(tab)} />;
};

export default OrganizationUsersRoutePage;
