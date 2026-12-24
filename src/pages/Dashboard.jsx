import AttendanceCard from "../components/dashboard/AttendanceCard";
import AttendanceCalendar from "../components/dashboard/AttendanceCalendar";
import AnnouncementsCard from "../components/dashboard/AnnouncementsCard";
import ContractsEnding from "../components/dashboard/ContractsEnding";
import { useEffect, useState } from "react";
import api from "../api/axios";
import Wrapper from "../components/layouts/Wrapper";
import useAttendanceStore from "../store/AttendanceStore";
import useUserStore from "../store/UserStore";
import PageHeader from "../components/ui/PageHeader";
import { CardHeader } from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";

const STAT_ICONS = {
  employees:
    "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  present: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  leave: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  late: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
};

function StatCard({ label, value, icon, tone }) {
  return (
    <div className="surface p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-ink-500">{label}</p>
        <span className={`rounded-md p-1.5 ${tone}`}>
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
          </svg>
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-ink-900">
        {value === null ? <Skeleton className="my-1 h-6 w-12" /> : value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const attendanceData = useAttendanceStore((state) => state.attendance);
  const historyData = useAttendanceStore((state) => state.history);
  const user = useUserStore((state) => state.user);
  const fetchDashboard = useAttendanceStore((state) => state.fetchDashboard);
  const getMe = useUserStore((state) => state.getMe);

  const [dashboardStats, setDashboardStats] = useState(null); // null while loading

  const isAdmin = user?.role?.name === "Admin";

  useEffect(() => {
    const fetchToday = async () => {
      try {
        await Promise.all([fetchDashboard(), getMe()]);
      } catch (error) {
        console.log(error);
      }
    };
    fetchToday();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchAdminStats = async () => {
      try {
        const res = await api.get("/dashboard");
        if (res.data?.data?.data) {
          setDashboardStats(res.data.data.data);
        } else if (res.data?.data) {
          setDashboardStats(res.data.data);
        }
      } catch (error) {
        setDashboardStats({});
        console.log(error);
      }
    };

    fetchAdminStats();
  }, [isAdmin]);

  const statValue = (key) => (dashboardStats ? dashboardStats[key] || 0 : null);

  const stats = [
    {
      label: "Total employees",
      value: statValue("totalEmployees"),
      icon: STAT_ICONS.employees,
      tone: "bg-brand-50 text-brand-600",
    },
    {
      label: "Present today",
      value: statValue("presentToday"),
      icon: STAT_ICONS.present,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "On leave",
      value: statValue("onLeave"),
      icon: STAT_ICONS.leave,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "Late arrivals",
      value: statValue("lateArrival"),
      icon: STAT_ICONS.late,
      tone: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          description={new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "Asia/Jakarta",
          })}
        />

        {isAdmin && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>
        )}

        {isAdmin && <ContractsEnding />}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="surface overflow-hidden xl:col-span-2">
            <CardHeader
              title="Today's attendance"
              description="Check in and out to keep your records up to date."
            />
            <div className="p-5 sm:p-6">
              <AttendanceCard data={{ attendance: attendanceData, user }} />
            </div>
          </section>

          <section className="surface overflow-hidden xl:col-span-1">
            <CardHeader title="This month" />
            <div className="p-5 sm:p-6">
              <AttendanceCalendar attendance={historyData} />
            </div>
          </section>
        </div>

        <AnnouncementsCard />
      </div>
    </Wrapper>
  );
}
