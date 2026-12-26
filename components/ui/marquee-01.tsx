import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee-01-utils/marquee";

const reviews = [
  {
    name: "Avery Brooks",
    username: "Design student",
    body: "The lessons are clear and easy to return to. I can pick up right where I stopped and keep moving through the course at my own pace.",
    profile:
      "https://cdn.21st.dev/assets/mirror/b5/b539abc60701ab9cbcd73f9241d13a14a09582a4fd06c65784cb5567d77a2e0e.webp",
  },
  {
    name: "Mina Park",
    username: "Course learner",
    body: "Having the full curriculum beside the video makes it simple to find the next lesson and revisit the parts I want to practice.",
    profile:
      "https://cdn.21st.dev/assets/mirror/2b/2bc5f22fa3400c61a2161d14e3dce5a0804badebfc1b3d9cbe844feaa3b72180.webp",
  },
  {
    name: "Noah Ellis",
    username: "Independent learner",
    body: "I like being able to learn in short sessions. My progress is saved, so it feels easy to make steady progress during a busy week.",
    profile:
      "https://cdn.21st.dev/assets/mirror/e1/e1e172821860559f890ef5ef7c14cc66a6c1ec001f3bbeb6dddd349c0081dd6b.webp",
  },
  {
    name: "Sofia Bennett",
    username: "Course learner",
    body: "The examples and downloadable materials make it easier to follow along and try each idea for myself.",
    profile:
      "https://cdn.21st.dev/assets/mirror/61/61fda783ca2662349458bad61a434038016f05d6a14bd7c5a314f48c8ee8be03.webp",
  },
  {
    name: "Ethan Rivera",
    username: "Creative learner",
    body: "I can watch a lesson, mark it complete, and see how far I have come. That makes a big course feel manageable.",
    profile:
      "https://cdn.21st.dev/assets/mirror/c5/c5ee2e124ea7334450d30a46607f793534f567e97d4b708cda110a06aeed4953.webp",
  },
  {
    name: "Leila Morgan",
    username: "Returning learner",
    body: "The course layout keeps everything together. Video, notes, resources, and the next lesson are all easy to find.",
    profile:
      "https://cdn.21st.dev/assets/mirror/2b/2bc5f22fa3400c61a2161d14e3dce5a0804badebfc1b3d9cbe844feaa3b72180.webp",
  },
];

type Review = (typeof reviews)[number];

function ReviewCard({ profile, name, username, body }: Review) {
  return (
    <Card className="h-full w-[min(78vw,22rem)] shrink-0 border border-[var(--landing-border)] bg-[var(--color-surface-raised)] p-4 text-left shadow-none sm:w-80">
      <CardContent className="flex h-full flex-col gap-3 p-0">
        <div className="flex items-center gap-3">
          <Image
            className="size-10 rounded-full object-cover"
            src={profile}
            width={40}
            height={40}
            alt=""
            unoptimized
          />
          <div>
            <p className="text-sm font-medium text-foreground">{name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{username}</p>
          </div>
        </div>
        <p className="text-sm leading-6 text-foreground">“{body}”</p>
      </CardContent>
    </Card>
  );
}

export default function TestimonialMarquee() {
  const firstRow = reviews.slice(0, 3);
  const secondRow = reviews.slice(3);

  return (
    <section id="stories" className="testimonial-section" aria-labelledby="stories-title">
      <div className="testimonial-heading">
        <p className="eyebrow">SAMPLE LEARNER STORIES</p>
        <h2 id="stories-title">A little progress adds up.</h2>
        <p>Demo testimonials for the page preview. Replace these with real student feedback before publishing.</p>
      </div>
      <div className="testimonial-marquee" aria-label="Sample learner testimonials">
        <Marquee pauseOnHover className="[--duration:32s]">
          {firstRow.map((review) => (
            <ReviewCard key={review.name} {...review} />
          ))}
        </Marquee>
        <Marquee reverse pauseOnHover className="[--duration:38s]">
          {secondRow.map((review) => (
            <ReviewCard key={review.name} {...review} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
