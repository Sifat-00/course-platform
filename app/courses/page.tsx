import type { Metadata } from "next";
import Link from "next/link";
import { CourseGrid } from "@/components/course-grid";

export const metadata: Metadata = {
  title: "Courses | Forma",
  description: "Explore courses in Claude Code, mobile app development with Codex, and SEO.",
};

export default function CoursesPage() {
  return (
    <div className="course-catalog">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Forma home">
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span>forma<span className="brand-period">.</span></span>
        </Link>
        <Link className="catalog-home" href="/">Back to home</Link>
      </header>
      <main className="featured-courses catalog-content">
        <div className="catalog-heading">
          <h1>Courses</h1>
          <p>Build with AI, create a mobile app, or help more people find your website.</p>
        </div>
        <CourseGrid showTopics />
      </main>
    </div>
  );
}
