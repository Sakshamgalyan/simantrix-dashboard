import { redirect } from "next/navigation";

const OrganizationSubscriptionRedirectPage = () => {
  redirect("/organization/billing?tab=plans");
};

export default OrganizationSubscriptionRedirectPage;
