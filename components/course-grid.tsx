import Image from "next/image";
import Link from "next/link";

export const courses = [
  {
    slug: "claude-code",
    title: "Build faster with Claude Code",
    category: "AI development",
    description: "Plan, build, and review changes to a project with Claude Code in your terminal.",
    image: "/images/course-claude-cover.webp",
    level: "Beginner friendly",
    topics: ["Set up Claude Code in a project", "Break a feature into tasks", "Review changes and run tests"],
  },
  {
    slug: "codex-mobile",
    title: "Create a mobile app with Codex",
    category: "App development",
    description: "Turn an app idea into a working prototype, then test and refine it with Codex.",
    image: "/images/course-codex-cover.webp",
    level: "Project based",
    topics: ["Scope the first version", "Build screens and navigation", "Test the app and refine the experience"],
  },
  {
    slug: "seo",
    title: "Practical SEO for your website",
    category: "Search & growth",
    description: "Find what your audience searches for, improve your pages, and measure organic traffic.",
    image: "/images/course-seo-cover.webp",
    level: "Beginner friendly",
    topics: ["Research keywords and search intent", "Improve titles, headings, and internal links", "Track visibility and clicks"],
  },
  {
    slug: "nextjs-websites",
    title: "Build your first Next.js website",
    category: "Web development",
    description: "Build a responsive website with reusable components, page routes, and a shared layout.",
    image: "/images/course-nextjs-cover.webp",
    level: "Project based",
    topics: ["Create pages and layouts", "Build responsive components", "Prepare the site for deployment"],
  },
  {
    slug: "ui-design",
    title: "UI design fundamentals",
    category: "Design",
    description: "Use typography, spacing, and color to design interfaces that are easy to read and navigate.",
    image: "/images/course-ui-cover.webp",
    level: "Beginner friendly",
    topics: ["Create a clear visual hierarchy", "Choose accessible colors", "Design a responsive page layout"],
  },
  {
    slug: "sql-fundamentals",
    title: "SQL and database fundamentals",
    category: "Data & databases",
    description: "Write queries, connect related tables, and use SQL to answer practical questions.",
    image: "/images/course-sql-cover.webp",
    level: "Beginner friendly",
    topics: ["Filter and sort query results", "Join related tables", "Summarize data with grouped queries"],
  },
];

export function CourseGrid({ showTopics = false }: { showTopics?: boolean }) {
  const Heading = showTopics ? "h2" : "h3";
  const visibleCourses = showTopics ? courses : courses.slice(0, 3);

  return (
    <div className="featured-course-grid">
      {visibleCourses.map((course) => (
        <article className="featured-course-card" id={showTopics ? course.slug : undefined} key={course.slug}>
          <div className="featured-course-image-wrap">
            <Image
              className="featured-course-image"
              src={course.image}
              alt=""
              fill
              sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 900px) calc(50vw - 31px), 347px"
            />
            <span className="featured-course-category">{course.category}</span>
          </div>
          <div className="featured-course-content">
            <Heading>{course.title}</Heading>
            <p>{course.description}</p>
            <div className="featured-course-meta">{course.level}</div>
            {showTopics ? (
              <details className="course-topics">
                <summary>What you’ll learn</summary>
                <ul>
                  {course.topics.map((topic) => <li key={topic}>{topic}</li>)}
                </ul>
              </details>
            ) : (
              <Link href={`/courses#${course.slug}`} aria-label={`Explore ${course.title}`}>
                Explore course <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
