import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "./Header";
import Sidebar from "./Sidebar";
import useAuthStore from "../../store/AuthStore";

export default function Wrapper({ children }) {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch {
      // The session cookie is still valid, so do not pretend it is over.
      Swal.fire({
        icon: "error",
        title: "Could not sign out",
        text: "Please check your connection and try again.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-ink-50">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="lg:pl-64">
        <Header
          onLogout={handleLogout}
          onOpenMenu={() => setIsSidebarOpen(true)}
        />

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="animate-page-in">{children}</div>

          <p className="mt-10 border-t border-ink-200 pt-4 text-xs text-ink-400">
            © {new Date().getFullYear()} HRIS Portal
          </p>
        </main>
      </div>
    </div>
  );
}
