import useAuthStore from "../store/AuthStore";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useState } from "react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { Field } from "../components/ui/Field";
import AuthShell, { FormError } from "../components/layouts/AuthShell";

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const navigate = useNavigate();
  const resetPassword = useAuthStore((state) => state.resetPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await resetPassword(token, password);
      setIsSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Token tidak valid atau sudah kedaluwarsa.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title={isSuccess ? "Password updated" : "Set a new password"}
      subtitle={
        isSuccess
          ? "You can now sign in with your new password."
          : "Choose a strong password with at least 6 characters."
      }
      footer={
        !isSuccess && (
          <>
            <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
              Back to sign in
            </Link>
          </>
        )
      }
    >
      {isSuccess ? (
        <div className="rounded-xl border border-ink-200 bg-surface p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <div className="text-sm text-ink-600">
              <p className="font-medium text-ink-900">All set</p>
              <p className="mt-1 leading-relaxed">
                Your password has been changed. Sign in to continue.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-5 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            Go to sign in
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormError>{error}</FormError>

          <Field label="New password" htmlFor="password">
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-400 transition-colors hover:text-ink-700"
              >
                {showPassword ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 102.8 2.8M9.4 5.5A9.7 9.7 0 0112 5c5 0 9 4.5 9 7 0 .9-.6 2-1.6 3.1M6.2 6.7C4 8.2 3 10.3 3 12c0 2.5 4 7 9 7 1.3 0 2.5-.3 3.6-.8" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12c0 2.5-4 7-9 7s-9-4.5-9-7 4-7 9-7 9 4.5 9 7z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>
          </Field>

          <Field label="Confirm password" htmlFor="confirm-password">
            <Input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </Field>

          <Button type="submit" loading={isLoading} className="w-full py-2.5">
            Update password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
