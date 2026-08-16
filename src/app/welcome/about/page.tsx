"use client";

import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";

const team = [
  {
    name: "Aom",
    role: { th: "ผู้ร่วมก่อตั้ง & CEO", en: "Co-founder & CEO" },
    bio: {
      th: "อดีตผู้บริหารเกมและอีคอมเมิร์ซ มากประสบการณ์ด้าน growth และแบรนด์ เชื่อว่าความรักในของสะสมสามารถถูกถ่ายทอดผ่านดิจิทัลได้",
      en: "Ex-game & e-commerce exec. Passionate about growth, brand, and digitizing collector culture.",
    },
    emoji: "👩‍💼",
  },
  {
    name: "Beam",
    role: { th: "ผู้ร่วมก่อตั้ง & COO", en: "Co-founder & COO" },
    bio: {
      th: "เชี่ยวชาญการดำเนินงานและ community มากกว่า 8 ปี ดูแลกิจกรรม ผู้เล่น และ lifecycle ของผู้ใช้",
      en: "8+ years in ops & community. Owns campaigns, player engagement, and lifecycle.",
    },
    emoji: "🧑‍💻",
  },
  {
    name: "Ton",
    role: { th: "ผู้ร่วมก่อตั้ง & CTO", en: "Co-founder & CTO" },
    bio: {
      th: "สถาปนิกระบบอีคอมเมิร์ซและ realtime มากประสบการณ์ด้าน fairness algorithm และ high concurrency",
      en: "E-commerce & realtime systems architect. Focused on fairness algorithms and scale.",
    },
    emoji: "👨‍🔬",
  },
];

export default function AboutPage() {
  const { m, pick } = useLocale();

  return (
    <div className="pb-8">
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-100 via-pink-50 to-sky-100 px-6 py-16 md:py-24">
        <div className="pointer-events-none absolute -top-10 right-0 h-64 w-64 rounded-full bg-[#FFE100]/40 blur-3xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="mb-4 text-3xl font-black md:text-5xl">
            {m.about.title}
          </h1>
          <p className="text-base leading-relaxed text-neutral-700 md:text-lg">
            {m.about.intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-base leading-relaxed text-neutral-700 md:text-lg">
          {m.about.mission}
        </p>
      </section>

      <section className="bg-surface px-6 py-14">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-10 text-center text-2xl font-black">
            {m.about.teamTitle}
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-neutral-100 bg-white p-6 text-center shadow-sm"
              >
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE100] to-amber-200 text-4xl shadow">
                  {member.emoji}
                </div>
                <h3 className="text-lg font-black">{member.name}</h3>
                <p className="mb-3 text-xs font-semibold text-amber-700">
                  {pick(member.role)}
                </p>
                <p className="text-sm leading-relaxed text-neutral-600">
                  {pick(member.bio)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-14 text-center">
        <h2 className="mb-4 text-2xl font-black">{m.about.whyTitle}</h2>
        <p className="mb-8 text-base leading-relaxed text-neutral-700">
          {m.about.whyBody}
        </p>
        <Link
          href="/h5"
          className="inline-flex h-12 items-center justify-center rounded-xl bg-[#FFE100] px-8 text-base font-bold text-black shadow-lg shadow-yellow-500/25 transition hover:bg-[#F0D200] active:scale-95"
        >
          {m.nav.enter}
        </Link>
      </section>
    </div>
  );
}
