import Wrapper from "../components/layouts/Wrapper";
import RequestReview from "../components/requests/RequestReview";
import PageHeader from "../components/ui/PageHeader";
import useUserStore from "../store/UserStore";
import Forbidden from "./Forbidden";

export default function TeamRequests() {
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
          title="Team requests"
          description="Review attendance corrections and overtime of your department."
        />
        {user && <RequestReview scope="team" />}
      </div>
    </Wrapper>
  );
}
