"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ProjectCard } from "@/components/site/project-card";
import type { ProjectSummary } from "@/lib/data/content";

const SLIDE_INTERVAL_MS = 3000;
const CARD_WIDTH_PX = 320;
const FADE_PX = 48;

export function LatestProjects({ projects }: { projects: ProjectSummary[] }) {
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;

    const slideNext = () => {
      const maxScroll = slider.scrollWidth - slider.clientWidth;
      if (slider.scrollLeft >= maxScroll - 1) {
        slider.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        slider.scrollBy({ left: CARD_WIDTH_PX, behavior: "smooth" });
      }
    };

    const start = () => {
      stop();
      timer = window.setInterval(slideNext, SLIDE_INTERVAL_MS);
    };
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };

    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);
    slider.addEventListener("touchstart", stop, { passive: true });
    slider.addEventListener("touchend", start, { passive: true });
    start();

    return () => {
      stop();
      slider.removeEventListener("mouseenter", stop);
      slider.removeEventListener("mouseleave", start);
      slider.removeEventListener("touchstart", stop);
      slider.removeEventListener("touchend", start);
    };
  }, []);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const update = () => {
      const past = slider.scrollWidth - slider.clientWidth - slider.scrollLeft;
      const start = Math.min(slider.scrollLeft, FADE_PX);
      const end = Math.min(Math.max(past, 0), FADE_PX);
      slider.style.setProperty("--rail-fade-start", start + "px");
      slider.style.setProperty("--rail-fade-end", end + "px");
    };

    update();
    slider.addEventListener("scroll", update, { passive: true });

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(slider);

    return () => {
      slider.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);

  if (projects.length === 0) return null;

  return (
    <>
      <div className="flex flex-row items-center justify-between gap-2 mb-3 md:mb-4">
        <h2 className="text-xl sm:text-2xl font-medium">Latest Projects</h2>
        <Link
          href="/projects"
          className="group flex items-center hover:text-zinc-200 transition-colors duration-300"
        >
          <span className="transform transition-transform duration-300 group-hover:-translate-x-1">
            View All
          </span>
          <svg
            className="w-3 h-3 sm:w-4 sm:h-4 ml-1 transition-transform duration-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </Link>
      </div>

      <div className="relative mb-6 sm:mb-6 md:mb-8 lg:mb-8">
        <div
          ref={sliderRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide scroll-smooth rail-fade"
        >
          {projects.map((project, position) => (
            <div key={project.slug} className="flex-none w-80 h-[350px]">
              <ProjectCard project={project} eager={position === 0} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
