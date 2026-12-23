import useAuthStore from "../store/AuthStore";
import { Link } from "react-router-dom";
import { useState } from "react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { Field } from "../components/ui/Field";
import AuthShell, { FormError } from "../components/layouts/AuthShell";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const forgotPassword = useAuthStore((state) => state.forgotPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await forgotPassword(email);
      setIsSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title={isSubmitted ? "Check your email" : "Reset your password"}
      subtitle={
        isSubmitted
          ? "We've sent reset instructions to your inbox."
          : "Enter your work email and we'll send you a reset link."
      }
      footer={
        <>
          Remembered it?{" "}
          <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
            Back to sign in
          </Link>
        </>
      }
    >
      {isSubmitted ? (
        <div className="rounded-xl border border-ink-200 bg-surface p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <div className="text-sm text-ink-600">
              <p className="font-medium text-ink-900">Instructions sent</p>
              <p className="mt-1 leading-relaxed">
                Check <span className="font-medium text-ink-800">{email}</span>,
                including your spam folder.
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="mt-5 block w-full rounded-lg border border-ink-200 py-2.5 text-center text-sm font-medium text-ink-700 transition-colors hover:bg-ink-50"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormError>{error}</FormError>

          <Field label="Work email" htmlFor="email">
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <Button type="submit" loading={isLoading} className="w-full py-2.5">
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
