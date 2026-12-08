import { HolidaysFeature } from "@/features/holidays";

const OrganizationHolidaysRoutePage = async ({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) => {
  const params = await searchParams;
  return <HolidaysFeature initialTab={params.tab} />;
};

export default OrganizationHolidaysRoutePage;
