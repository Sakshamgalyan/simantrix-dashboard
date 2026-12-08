import PeoplePage from "@/features/people/page";

export default async function OrganizationPeopleRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  return <PeoplePage initialTab={params.tab} />;
}
