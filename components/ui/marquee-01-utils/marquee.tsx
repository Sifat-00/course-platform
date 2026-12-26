import type { ReactNode } from "react";

type MarqueeProps = {
  children: ReactNode;
  className?: string;
  pauseOnHover?: boolean;
  reverse?: boolean;
};

export function Marquee({
  children,
  className = "",
  pauseOnHover = false,
  reverse = false,
}: MarqueeProps) {
  return (
    <div
      className={`marquee-viewport ${pauseOnHover ? "marquee-pause-on-hover" : ""} ${className}`}
    >
      <div className={`marquee-track ${reverse ? "marquee-reverse" : ""}`}>
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
