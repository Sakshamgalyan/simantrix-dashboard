import { redirect } from "next/navigation";

const AdminQueuesRedirectPage = () => {
  redirect("/admin/ecosystem?tab=queues");
};

export default AdminQueuesRedirectPage;
