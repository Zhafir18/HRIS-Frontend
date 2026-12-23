import AttendanceRecap from "../components/attendance/AttendanceRecap";
import Wrapper from "../components/layouts/Wrapper";
import PageHeader from "../components/ui/PageHeader";
import useUserStore from "../store/UserStore";
import Forbidden from "./Forbidden";

export default function TeamAttendance() {
  const user = useUserStore((state) => state.user);

  if (user && !user.is_head) {
    return (
      <Wrapper>
        <Forbidden />
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Team attendance"
          description="Monthly attendance of everyone in your department."
        />
        {user && <AttendanceRecap isTeam />}
      </div>
    </Wrapper>
  );
}
