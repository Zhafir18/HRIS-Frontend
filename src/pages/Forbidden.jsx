import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";

export default function Forbidden() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-ink-500">
        Error 403
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink-900">
        You don't have access to this page
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-500">
        Your account doesn't have permission to view this section. If you think
        this is a mistake, please contact your administrator.
      </p>
      <div className="mt-6 flex gap-2">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go back
        </Button>
        <Button onClick={() => navigate("/dashboard")}>Open dashboard</Button>
      </div>
    </div>
  );
}
