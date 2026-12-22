import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import useUserStore from "../../store/UserStore";
import Forbidden from "../Forbidden";

/**
 * Admin gate — the navigation itself lives in the shared sidebar, this layout
 * only blocks non-admin users from the /admin/* routes.
 */
export default function AdminLayout() {
  const user = useUserStore((state) => state.user);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsChecking(false), 100);
    return () => clearTimeout(timer);
  }, [user]);

  const isAdmin = user?.role?.name === "Admin";

  if (isChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600" />
      </div>
    );
  }

  return isAdmin ? <Outlet /> : <Forbidden />;
}
