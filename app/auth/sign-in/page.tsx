import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { auth } from "@/lib/auth/server";
import { GoogleSignIn } from "./google-sign-in";
import { BookAnimation } from "./book-animation";
import { EmailAuthForm } from "../email-auth-form";
import styles from "./sign-in.module.css";

export const metadata: Metadata = {
  title: "Sign in | Forma",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <main className={styles.page}>
      <section aria-labelledby="sign-in-title" className={styles.panel}>
        <div className={styles.form}>
          <div className={styles.welcomeIcon} aria-hidden="true"><Sparkles /></div>
          <h1 id="sign-in-title">Welcome to Forma <span aria-hidden="true">✦</span></h1>
          <p className={styles.intro}>Sign in to continue learning and keep your course progress together.</p>
          {auth ? (
            <>
              <EmailAuthForm mode="sign-in" />
              <div className={styles.socialDivider}>Or sign in with</div>
              <Suspense fallback={null}>
                <GoogleSignIn label="Sign in with Google" />
              </Suspense>
            </>
          ) : (
            <p className={styles.status} role="status">Sign-in is temporarily unavailable.</p>
          )}
          <p className={styles.switchAuth}>New to Forma? <Link href="/auth/sign-up">Create an account</Link></p>
        </div>
      </section>
      <BookAnimation />
    </main>
  );
}
