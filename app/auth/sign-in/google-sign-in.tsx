"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import styles from "./sign-in.module.css";

export function GoogleSignIn({ label }: { label: string }) {
  const params = useSearchParams();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signIn() {
    setPending(true);
    setFailed(false);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: new URL("/dashboard", window.location.origin).href,
        errorCallbackURL: new URL(`${window.location.pathname}?error=google`, window.location.origin).href,
      });
      if (error) throw error;
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className={styles.providerButton} aria-label={pending ? "Opening Google" : label} title={label} onClick={signIn} disabled={pending} aria-busy={pending}>
        <span className={styles.googleMark} aria-hidden="true">G</span>
      </button>
      {pending && <p className={styles.status} role="status">Opening Google…</p>}
      {params.get("verified") === "1" && <p className={styles.status} role="status">Email verified. You can now sign in.</p>}
      {(failed || params.has("error")) && (
        <p role="alert" className={styles.error}>Google sign-in couldn’t be completed. Please try again.</p>
      )}
    </>
  );
}
