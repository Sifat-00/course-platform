import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { auth } from "@/lib/auth/server";
import { GoogleSignIn } from "../sign-in/google-sign-in";
import { BookAnimation } from "../sign-in/book-animation";
import { EmailAuthForm } from "../email-auth-form";
import styles from "../sign-in/sign-in.module.css";

export const metadata: Metadata = {
  title: "Create account | Forma",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <main className={styles.page}>
      <section aria-labelledby="sign-up-title" className={`${styles.panel} ${styles.signupPanel}`}>
        <div className={styles.form}>
          <div className={styles.welcomeIcon} aria-hidden="true"><Sparkles /></div>
          <h1 id="sign-up-title">Welcome to Forma <span aria-hidden="true">✦</span></h1>
          <p className={styles.intro}>Create your account to save your progress and pick up where you left off.</p>
          {auth ? (
            <>
              <EmailAuthForm mode="sign-up" />
              <div className={styles.socialDivider}>Or sign up with</div>
              <Suspense fallback={null}>
                <GoogleSignIn label="Sign up with Google" />
              </Suspense>
            </>
          ) : (
            <p className={styles.status} role="status">Sign-up is temporarily unavailable.</p>
          )}
          <p className={styles.switchAuth}>Already have an account? <Link href="/auth/sign-in">Sign in</Link></p>
        </div>
      </section>
      <BookAnimation />
    </main>
  );
}
