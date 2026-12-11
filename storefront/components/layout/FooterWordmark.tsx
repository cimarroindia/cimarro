"use client";

import * as React from "react";
import { shellConfig } from "@/config/shell";
import { siteConfig } from "@/config/site";

/**
 * Giant masked wordmark frame at the bottom of the footer with crossfading editorial imagery.
 */
export function FooterWordmark() {
  const slides = shellConfig.footer.wordmarkSlides;
  const [activeIndex, setActiveIndex] = React.useState(0);
  const maskId = React.useId();

  React.useEffect(() => {
    if (slides.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[activeIndex];

  return (
    <div className="mt-10 w-full overflow-hidden select-none" aria-hidden="true">
      {/* Centered dot + location/editorial caption */}
      <div className="mb-3 flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-gray-500">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <span>{activeSlide.caption}</span>
      </div>

      {/* Masked Wordmark Frame */}
      <svg
        viewBox="0 0 1200 220"
        className="block w-full h-auto"
        role="img"
        aria-label={siteConfig.brandName}
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="1200" height="220" fill="black" />
            <text
              x="600"
              y="196"
              textAnchor="middle"
              fill="white"
              fontWeight="800"
              fontSize="245"
              letterSpacing="-6"
            >
              {siteConfig.brandName.toLowerCase()}
            </text>
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          {slides.map((slide, idx) => (
            <image
              key={slide.caption}
              href={slide.image}
              x="0"
              y="0"
              width="1200"
              height="220"
              preserveAspectRatio="xMidYMid slice"
              style={{
                opacity: idx === activeIndex ? 1 : 0,
                transition: "opacity 900ms ease-in-out",
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
