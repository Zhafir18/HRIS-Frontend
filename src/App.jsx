import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import AdminLayout from "./pages/admin/AdminLayout";
import Users from "./pages/admin/Users";
import Roles from "./pages/admin/Roles";
import AttendanceLogs from "./pages/admin/Attendance";
import Departments from "./pages/admin/Departments";
import Offices from "./pages/admin/Offices";
import LeaveRequests from "./pages/LeaveRequests";
import Tasks from "./pages/Tasks";
import TeamAttendance from "./pages/TeamAttendance";
import TeamLeaves from "./pages/TeamLeaves";
import Profile from "./pages/Profile";
import Announcements from "./pages/admin/Announcements";
import Requests from "./pages/Requests";
import TeamRequests from "./pages/TeamRequests";
import ManageRequests from "./pages/admin/ManageRequests";
import WorkHours from "./pages/admin/WorkHours";
import Holidays from "./pages/admin/Holidays";
import ManageLeaves from "./pages/admin/ManageLeaves";
import Salary from "./pages/Salary";
import ManageSalary from "./pages/admin/ManageSalary";
import ChatWidget from "./components/ChatWidget";
import NotificationToasts from "./components/ui/NotificationToasts";
import useUserStore from "./store/UserStore";
import { useEffect } from "react";

function App() {
  const getMe = useUserStore((state) => state.getMe);
  const userId = useUserStore((state) => state.user?.id);

  useEffect(() => {
    getMe().catch(() => {
      console.log("No active session");
    });
  }, [getMe]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/leave-requests" element={<LeaveRequests />} />
        <Route path="/team-attendance" element={<TeamAttendance />} />
        <Route path="/team-leaves" element={<TeamLeaves />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/team-requests" element={<TeamRequests />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/salary" element={<Salary />} />

        <Route element={<AdminLayout />}>
          <Route path="/admin/attendance" element={<AttendanceLogs />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/roles" element={<Roles />} />
          <Route path="/admin/departments" element={<Departments />} />
          <Route path="/admin/announcements" element={<Announcements />} />
          <Route path="/admin/offices" element={<Offices />} />
          <Route path="/admin/leaves" element={<ManageLeaves />} />
          <Route path="/admin/requests" element={<ManageRequests />} />
          <Route path="/admin/work-hours" element={<WorkHours />} />
          <Route path="/admin/holidays" element={<Holidays />} />
          <Route path="/admin/salary" element={<ManageSalary />} />
        </Route>
        <Route path="/admin" element={<Navigate to="/admin/attendance" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NotificationToasts />
      {/* A new account must not see the previous one's conversation. */}
      <ChatWidget key={userId ?? "guest"} />
    </BrowserRouter>
  );
}

export default App;
