import useAdminStore from "./AdminStore";
import useAttendanceStore from "./AttendanceStore";
import useAuthStore from "./AuthStore";
import useInboxStore from "./InboxStore";
import useLeaveStore from "./LeaveStore";
import useNotificationStore from "./NotificationStore";
import useSalaryStore from "./SalaryStore";
import useTaskStore from "./TaskStore";
import useUserStore from "./UserStore";
import useWorkScheduleStore from "./WorkScheduleStore";

// Logging out does not reload the page, so whatever the previous account
// loaded must be dropped before the next one signs in.
export const resetSession = () => {
  useNotificationStore.getState().disconnectSocket();
  useTaskStore.getState().clearBoard();
  useInboxStore.getState().clearCounts();
  [
    useAdminStore,
    useAttendanceStore,
    useAuthStore,
    useLeaveStore,
    useNotificationStore,
    useSalaryStore,
    useTaskStore,
    useUserStore,
    useWorkScheduleStore,
  ].forEach((store) => store.setState(store.getInitialState(), true));
  // Known to be signed out, so admin pages do not wait for an answer.
  useUserStore.setState({ hasChecked: true });
};
