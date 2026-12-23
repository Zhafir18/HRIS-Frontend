import { Outlet } from "react-router-dom";
import useUserStore from "../../store/UserStore";
import PageLoader from "../../components/ui/PageLoader";
import Forbidden from "../Forbidden";

/**
 * Admin gate — the navigation itself lives in the shared sidebar, this layout
 * only blocks non-admin users from the /admin/* routes.
 */
export default function AdminLayout() {
  const user = useUserStore((state) => state.user);
  const hasChecked = useUserStore((state) => state.hasChecked);
  const isAdmin = user?.role?.name === "Admin";

  if (!user && !hasChecked) return <PageLoader />;

  return isAdmin ? <Outlet /> : <Forbidden />;
}
