"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { reviews } from "@/lib/mock-data";

export function ReviewsSection() {
  const { m, pick } = useLocale();
  const loop = [...reviews, ...reviews];

  return (
    <section className="overflow-hidden py-14">
      <h2 className="mb-8 text-center text-2xl font-black md:text-3xl">
        <span className="relative inline-block">
          {m.reviews.title}
          <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#FFE100]/70" />
        </span>
      </h2>

      <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-2 md:justify-center">
        {loop.slice(0, 6).map((review, idx) => (
          <article
            key={`${review.id}-${idx}`}
            className="review-card w-72 flex-shrink-0 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-xl">
                {review.avatar}
              </span>
              <div>
                <div className="text-sm font-bold">{review.author}</div>
                <div className="text-xs text-neutral-400">{review.date}</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700">
              {pick(review.content)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
