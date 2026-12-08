import { redirect } from "next/navigation";

const AdminRealtimeRedirectPage = () => {
  redirect("/admin/ecosystem?tab=realtime");
};

export default AdminRealtimeRedirectPage;
