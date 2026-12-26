import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CourseGrid } from "@/components/course-grid";
import { LandingGlobe } from "@/components/landing-globe";
import TestimonialMarquee from "@/components/ui/marquee-01";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

function Brand() {
  return <a className="brand" href="#top" aria-label="Forma home"><span className="brand-mark">✳</span><span>forma<span className="brand-period">.</span></span></a>;
}

function DashboardPreview() {
  return (
    <div className="preview-shell">
      <Image
        className="dashboard-image"
        src="/images/learning-dashboard.png"
        alt="Forma learning dashboard showing course progress, study time, and courses in progress"
        width={1672}
        height={941}
        priority
      />
    </div>
  );
}

function FeaturedCourses() {
  return (
    <section className="featured-courses" id="courses" aria-labelledby="featured-courses-title">
      <div className="featured-courses-heading">
        <p className="eyebrow">FEATURED COURSES</p>
        <h2 id="featured-courses-title">Skills for what you want to build next.</h2>
        <p>Learn practical skills through focused lessons and projects you can put to work.</p>
      </div>
      <CourseGrid />
    </section>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <GuestLanding />
    </Suspense>
  );
}

async function GuestLanding() {
  if (auth) {
    let hasSession = false;
    try {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const sessionRequest = auth.getSession();
      const timeout = new Promise<null>((resolve) => {
        timeoutId = setTimeout(() => resolve(null), 1500);
      });
      const result = await Promise.race([sessionRequest, timeout]);
      if (timeoutId) clearTimeout(timeoutId);
      hasSession = Boolean(result?.data?.user);
    } catch {
      // Keep the public landing page available if the auth service fails.
    }
    if (hasSession) redirect("/dashboard");
  }

  return (
    <main id="top" className="landing-page">
      <div className="ambient ambient-top" /><div className="ambient ambient-bottom" />
      <header className="site-header"><Brand /><nav className="main-nav" aria-label="Main navigation"><a href="#how-it-works">Features</a><Link href="/courses">Courses</Link><a href="#stories">Reviews</a><a href="#pricing">Pricing</a></nav><div className="header-ctas"><Link className="sign-in" href="/auth/sign-in">Sign in</Link><Link className="button button-light button-nav" href="/auth/sign-up">Get started <span>↗</span></Link></div></header>
      <section className="hero" id="explore"><LandingGlobe placement="hero" /><div className="hero-glow" /><div className="hero-content"><div className="announcement"><span className="announcement-star">✦</span> Your next chapter starts here <span className="announcement-arrow">↗</span></div><h1>Learn more.<br /><span>Become more.</span></h1><p className="hero-copy">Find your next skill, follow your own pace, and turn the things you’re excited about into things you can do.</p><div className="hero-actions"><a className="button button-primary" href="#courses">Explore courses <span>↗</span></a><a className="button button-outline" href="#how-it-works"><span className="play-icon">▶</span> See how it works</a></div><div className="social-proof"><div className="avatar-stack"><Image className="proof-avatar proof-one" src="https://cdn.21st.dev/assets/mirror/b5/b539abc60701ab9cbcd73f9241d13a14a09582a4fd06c65784cb5567d77a2e0e.webp" alt="" width={24} height={24} unoptimized /><Image className="proof-avatar proof-two" src="https://cdn.21st.dev/assets/mirror/2b/2bc5f22fa3400c61a2161d14e3dce5a0804badebfc1b3d9cbe844feaa3b72180.webp" alt="" width={24} height={24} unoptimized /><Image className="proof-avatar proof-three" src="https://cdn.21st.dev/assets/mirror/e1/e1e172821860559f890ef5ef7c14cc66a6c1ec001f3bbeb6dddd349c0081dd6b.webp" alt="" width={24} height={24} unoptimized /><Image className="proof-avatar proof-four" src="https://cdn.21st.dev/assets/mirror/61/61fda783ca2662349458bad61a434038016f05d6a14bd7c5a314f48c8ee8be03.webp" alt="" width={24} height={24} unoptimized /></div><div><span className="proof-stars">★★★★★</span><span className="proof-copy"> Loved by <b>12,000+</b> curious minds</span></div></div></div><div className="orbit-line orbit-one" /><div className="orbit-line orbit-two" /><div className="spark spark-one">✦</div><div className="spark spark-two">·</div><div className="spark spark-three">✧</div></section>
      <section className="preview-section" aria-label="Product preview"><DashboardPreview /></section>
      <FeaturedCourses />
      <TestimonialMarquee />
      <section className="pricing-section" id="pricing" aria-labelledby="pricing-title">
        <div className="pricing-heading">
          <p className="eyebrow">SIMPLE PRICING</p>
          <h2 id="pricing-title">Choose how you want to learn.</h2>
          <p>Buy one course or unlock the full library.</p>
        </div>
        <div className="pricing-grid">
          <article className="pricing-card">
            <p className="pricing-name">Single course</p>
            <p className="pricing-price">$25 <span>one time</span></p>
            <p className="pricing-description">Get lifetime access to the course you choose.</p>
            <a className="pricing-action" href="/courses">Explore courses <span aria-hidden="true">↗</span></a>
          </article>
          <article className="pricing-card pricing-card-featured">
            <span className="pricing-badge">ALL COURSES</span>
            <p className="pricing-name">Monthly access</p>
            <p className="pricing-price">$50 <span>/ month</span></p>
            <p className="pricing-description">Watch every published course while your subscription is active.</p>
            <a className="pricing-action" href="/courses">Explore courses <span aria-hidden="true">↗</span></a>
          </article>
          <article className="pricing-card">
            <p className="pricing-name">Lifetime access</p>
            <p className="pricing-price">$250 <span>one time</span></p>
            <p className="pricing-description">Unlock every course, including courses added in the future.</p>
            <a className="pricing-action" href="/courses">Explore courses <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </section>
      <section className="below-fold" id="how-it-works"><div className="eyebrow">LEARNING, REIMAGINED</div><h2>Your next chapter<br />starts with one lesson.</h2><p>Expert-led courses, a pace that feels right, and a community that keeps you moving forward.</p><a className="button button-primary" href="#courses">Find your starting point <span>↗</span></a></section>
      <footer className="site-footer" id="get-started"><Brand /><span>Curiosity looks good on you.</span><a href="#top">Back to top ↑</a></footer>
    </main>
  );
}
