import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Library,
  Search,
  Settings,
  UserRound,
} from "lucide-react";
import { courses } from "@/components/course-grid";
import { auth } from "@/lib/auth/server";
import { SignOutButton } from "./sign-out";
import styles from "./dashboard.module.css";

export const metadata: Metadata = {
  title: "Student dashboard | Forma",
  robots: { index: false, follow: false },
};

const demoCourses = [
  { slug: "claude-code", completed: 6, total: 12, duration: "2.5 hours", progress: 50 },
  { slug: "codex-mobile", completed: 5, total: 10, duration: "2.0 hours", progress: 50 },
  { slug: "seo", completed: 7, total: 8, duration: "1.5 hours", progress: 88 },
];

export default function DashboardPage() {
  return (
    <Suspense fallback={<p role="status" className="p-8">Loading dashboard…</p>}>
      <StudentDashboard />
    </Suspense>
  );
}

async function StudentDashboard() {
  const result = await auth?.getSession();
  const user = result?.data?.user;
  if (!user) redirect("/auth/sign-in");

  const dashboardCourses = demoCourses.flatMap((demo) => {
    const course = courses.find((item) => item.slug === demo.slug);
    return course ? [{ ...course, ...demo }] : [];
  });

  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <aside className={styles.sidebar}>
          <div className={styles.brand} aria-label="Forma">
            <span className="brand-mark" aria-hidden="true">✳</span>
            <span>forma<span className="brand-period">.</span></span>
          </div>
          <nav className={styles.nav} aria-label="Student dashboard">
            <Link href="/dashboard" aria-current="page"><LayoutDashboard />Dashboard</Link>
            <a href="#my-courses"><BookOpen />My Courses</a>
            <Link href="/courses"><Library />Library</Link>
            <a href="#progress"><ChartNoAxesColumnIncreasing />Progress</a>
            <a href="#bookmarks"><Bookmark />Bookmarks</a>
            <a className={styles.settingsLink} href="#settings"><Settings />Settings</a>
          </nav>
          <div className={styles.sidebarAccount}>
            <span className={styles.accountAvatar}>{user.name?.slice(0, 1).toUpperCase() || "S"}</span>
            <span className={styles.accountName}>{user.name || user.email}</span>
            <SignOutButton />
          </div>
        </aside>

        <div className={styles.content}>
          <header className={styles.topbar}>
            <label className={styles.search}>
              <Search aria-hidden="true" />
              <input type="search" placeholder="Search courses, topics, or skills..." aria-label="Search courses, topics, or skills" />
              <kbd>⌘K</kbd>
            </label>
            <button className={styles.iconButton} aria-label="Notifications" type="button"><Bell /></button>
            <button className={styles.userButton} aria-label={user.name || "Student account"} type="button"><UserRound /></button>
          </header>

          <div className={styles.dashboardBody}>
            <header className={styles.welcome}>
              <h1>{user.name ? `Welcome, ${user.name}` : "Welcome back"}</h1>
              <p>Continue your learning journey and keep building new skills.</p>
            </header>

            <section className={styles.stats} id="progress" aria-label="Learning statistics">
              <article><span className={styles.statIcon}><Clock3 /></span><div><p>Study Time</p><strong>18.4 hours</strong></div><small>↑ +12%</small></article>
              <article><span className={styles.statIcon}><Library /></span><div><p>Courses in Progress</p><strong>3</strong></div></article>
              <article><span className={styles.statIcon}><CheckCircle2 /></span><div><p>Overall Completion</p><strong>62%</strong></div><small>↑ +8%</small></article>
            </section>

            <section className={styles.courses} id="my-courses" aria-labelledby="continue-heading">
              <div className={styles.sectionHeading}>
                <h2 id="continue-heading">Continue Learning</h2>
                <Link href="/courses">View All Courses <ArrowRight /></Link>
              </div>
              <div className={styles.courseGrid}>
                {dashboardCourses.map((course) => (
                  <article className={styles.courseCard} key={course.slug}>
                    <Link className={styles.courseCover} href={`/courses#${course.slug}`} aria-label={`Continue ${course.title}`}>
                      <Image src={course.image} alt="" fill sizes="(max-width: 760px) 100vw, 30vw" />
                    </Link>
                    <div className={styles.courseInfo}>
                      <h3><Link href={`/courses#${course.slug}`}>{course.title}</Link></h3>
                      <div className={styles.courseMeta}>
                        <span><BookOpen />{course.total} lessons</span>
                        <span><Clock3 />{course.duration}</span>
                      </div>
                      <div className={styles.progressRow}>
                        <progress aria-label={`Progress for ${course.title}`} value={course.progress} max={100} />
                        <span>{course.progress}%</span>
                        <Link className={styles.playButton} href={`/courses#${course.slug}`} aria-label={`Continue ${course.title}`}><span /></Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
