import Wrapper from "../../components/layouts/Wrapper";
import RequestReview from "../../components/requests/RequestReview";
import PageHeader from "../../components/ui/PageHeader";

export default function ManageRequests() {
  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader title="Requests" description="Review attendance corrections and overtime of everyone." />
        <RequestReview scope="admin" />
      </div>
    </Wrapper>
  );
}
