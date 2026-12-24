import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import useInboxStore from "../../store/InboxStore";
import useNotificationStore from "../../store/NotificationStore";
import useUserStore from "../../store/UserStore";
import { NAV_GROUPS, isNavItemActive } from "./navigation";

function NavIcon({ path }) {
  return (
    <svg
      className="h-[18px] w-[18px] shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

export default function Sidebar({ isOpen, onClose, onLogout }) {
  const location = useLocation();
  const user = useUserStore((state) => state.user);
  const isAdmin = user?.role?.name === "Admin";

  const mine = useInboxStore((state) => state.counts?.mine);
  const refreshCounts = useInboxStore((state) => state.refreshCounts);
  const latestNotification = useNotificationStore((state) => state.notifications[0]?.id);

  // On every page, and when a notification tells that a request came in.
  useEffect(() => {
    if (isAdmin) refreshCounts();
  }, [isAdmin, latestNotification, refreshCounts]);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const groups = NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.headOnly || user?.is_head),
  }));

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-scrim/40 transition-opacity lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-ink-200 bg-surface transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-ink-200 px-5">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-semibold text-white">
              H
            </span>
            <span className="text-sm font-semibold tracking-tight text-ink-900">
              HRIS Portal
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-md p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700 lg:hidden"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = isNavItemActive(location.pathname, item.path);
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? "bg-brand-50 font-medium text-brand-700"
                            : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                        }`}
                      >
                        <NavIcon path={item.icon} />
                        {item.name}
                        {isAdmin && item.showsInbox && mine > 0 && (
                          <span className="ml-auto rounded-full bg-brand-600 px-2 py-0.5 text-xs font-medium tabular-nums text-white">
                            {mine > 99 ? "99+" : mine}
                            <span className="sr-only"> requests need you</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-ink-200 p-3">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-100 text-xs font-semibold text-ink-700">
              {user?.username?.[0]?.toUpperCase() || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink-900">
                {user?.username || "Account"}
              </p>
              <p className="truncate text-xs text-ink-500">
                {user?.role?.name || "Member"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900"
          >
            <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
