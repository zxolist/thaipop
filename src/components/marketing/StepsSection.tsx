"use client";

import { useLocale } from "@/contexts/LocaleContext";

export function StepsSection() {
  const { m } = useLocale();

  const steps = [
    { n: "1", title: m.steps.s1Title, desc: m.steps.s1Desc, emoji: "🎁" },
    { n: "2", title: m.steps.s2Title, desc: m.steps.s2Desc, emoji: "✨" },
    { n: "3", title: m.steps.s3Title, desc: m.steps.s3Desc, emoji: "🚚" },
    { n: "4", title: m.steps.s4Title, desc: m.steps.s4Desc, emoji: "🔁" },
  ];

  return (
    <section className="bg-surface px-4 py-14">
      <h2 className="mb-10 text-center text-2xl font-black md:text-3xl">
        <span className="relative inline-block">
          {m.steps.title}
          <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#FFE100]/70" />
        </span>
      </h2>

      <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
        {steps.map((step) => (
          <div
            key={step.n}
            className="step-item group rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFE100] text-sm font-black">
                {step.n}
              </span>
              <span className="text-2xl">{step.emoji}</span>
            </div>
            <h3 className="mb-1.5 text-base font-bold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-neutral-600">
              {step.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
