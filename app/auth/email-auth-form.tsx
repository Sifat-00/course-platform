"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import styles from "./sign-in/sign-in.module.css";

export function EmailAuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const isSignup = mode === "sign-up";
  const [verificationEmail, setVerificationEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [consentError, setConsentError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const consent = fields.get("emailConsent") === "on";
    if (isSignup && !verificationEmail && !consent) {
      setConsentError(true);
      return;
    }
    setConsentError(false);
    setPending(true);
    setError("");
    setNotice("");

    try {
      if (verificationEmail) {
        const { error } = await authClient.emailOtp.verifyEmail({
          email: verificationEmail,
          otp: String(fields.get("code") ?? "").trim(),
        });
        if (error) throw error;
        router.replace("/auth/sign-in?verified=1");
      } else if (isSignup) {
        const firstName = String(fields.get("firstName") ?? "").trim();
        const lastName = String(fields.get("lastName") ?? "").trim();
        if (!firstName || !lastName) {
          setError("Enter your first and last name.");
          return;
        }
        const { data, error } = await authClient.signUp.email({
          name: `${firstName} ${lastName}`,
          email,
          password,
          callbackURL: new URL("/dashboard", window.location.origin).href,
        });
        if (error) throw error;
        setVerificationEmail(email);
        let signOutFailed = false;
        let verificationErrorMessage: string | null = null;
        try {
          const result = await authClient.emailOtp.sendVerificationOtp({
            email,
            type: "email-verification",
          });
          verificationErrorMessage = result.error?.message ?? null;
        } catch (failure) {
          verificationErrorMessage = failure instanceof Error ? failure.message : "Verification code request failed.";
        }
        if (data?.token) {
          try {
            await authClient.signOut();
          } catch {
            signOutFailed = true;
          }
        }
        if (verificationErrorMessage) {
          setError(`Your account was created, but the code could not be sent. ${verificationErrorMessage} You can try sending a new code.`);
        } else {
          setNotice(signOutFailed
            ? "Your account was created. Verify your email before signing in."
            : "Check your inbox for a verification code. Sign in after verifying your email.");
        }
      } else {
        const { error } = await authClient.signIn.email({ email, password });
        if (error?.code === "EMAIL_NOT_VERIFIED") {
          setVerificationEmail(email);
          return;
        }
        if (error) throw error;
        router.replace("/dashboard");
        router.refresh();
      }
    } catch (failure) {
      const message = typeof failure === "object" && failure !== null && "message" in failure && typeof failure.message === "string"
        ? failure.message
        : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setPending(false);
    }
  }

  async function resendCode() {
    if (pending) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: verificationEmail,
        type: "email-verification",
      });
      if (error) {
        setError(error.message || "Couldn't send a code. Try again.");
      } else {
        setNotice("A new verification code was requested. Check your inbox.");
      }
    } catch {
      setError("Couldn't send a code. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" className={styles.emailForm} onSubmit={submit} aria-busy={pending}>
      {verificationEmail ? (
        <>
          <p className={styles.status}>Enter the verification code sent to {verificationEmail}, or request a new one.</p>
          <label className={styles.field}>
            Verification code
            <input name="code" autoComplete="one-time-code" inputMode="numeric" required />
          </label>
        </>
      ) : (
        <>
          {isSignup && (
            <div className={styles.nameRow}>
              <label className={styles.field}>
                First name
                <input name="firstName" placeholder="First name" autoComplete="given-name" maxLength={60} required />
              </label>
              <label className={styles.field}>
                Last name
                <input name="lastName" placeholder="Last name" autoComplete="family-name" maxLength={60} required />
              </label>
            </div>
          )}
          <div className={styles.credentialsRow}>
            <label className={styles.field}>
              Email address
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>
            <div className={styles.passwordField}>
              <label className={styles.field}>
                Password
                <input name="password" type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} minLength={isSignup ? 8 : undefined} maxLength={128} placeholder={isSignup ? "At least 8 characters" : "Your password"} required />
              </label>
              <button type="button" className={styles.passwordToggle} aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          {isSignup && (
            <label className={styles.checkRow} data-invalid={consentError || undefined}>
              <input type="checkbox" name="emailConsent" onChange={() => setConsentError(false)} />
              I confirm that I can access this email address.
            </label>
          )}
        </>
      )}
      {consentError && <p className={styles.consentError} role="alert">Please confirm you can access this email address to continue.</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {notice && <p className={styles.status} role="status">{notice}</p>}
      <Button type="submit" className={styles.primaryButton} disabled={pending}>
        {pending ? "Please wait…" : verificationEmail ? "Verify email" : isSignup ? "Sign up" : "Sign in"}
      </Button>
      {verificationEmail && (
        <button type="button" className={styles.resend} onClick={resendCode} disabled={pending}>Send a new code</button>
      )}
    </form>
  );
}
