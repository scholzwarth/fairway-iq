import {
  BarChart3,
  Map,
  Trophy,
  TrendingUp,
  ChevronRight,
  Star,
} from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Track Every Round",
    description:
      "Log scores, fairways hit, greens in regulation, and putts for every hole. Build a complete picture of your game.",
  },
  {
    icon: TrendingUp,
    title: "Analyze Your Stats",
    description:
      "Spot patterns in your performance with beautiful charts. Know exactly where strokes are being gained or lost.",
  },
  {
    icon: Map,
    title: "Course Intelligence",
    description:
      "Detailed data for thousands of courses. Understand which holes challenge you most and plan your strategy.",
  },
  {
    icon: Trophy,
    title: "Compete & Improve",
    description:
      "Track your handicap progression, compare against friends, and set goals to lower your score.",
  },
];

const stats = [
  { value: "50K+", label: "Rounds Tracked" },
  { value: "2,400+", label: "Courses" },
  { value: "4.1 strokes", label: "Avg. Improvement" },
  { value: "98%", label: "Player Satisfaction" },
];

export default function LandingPage() {
  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-primary">
        {/* subtle grid pattern overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 40px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 40px)",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="flex flex-col items-center text-center">
            {/* badge */}
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-secondary/20 px-4 py-1.5 text-sm font-semibold text-secondary ring-1 ring-secondary/30">
              <Star className="size-3.5 fill-secondary text-secondary" />
              The Smarter Way to Play Golf
            </span>

            <h1 className="max-w-4xl text-5xl font-extrabold tracking-tight text-primary-foreground sm:text-6xl lg:text-7xl">
              Master <span className="text-secondary">Every Round</span> You
              Play
            </h1>

            <p className="mt-6 max-w-2xl text-lg text-primary-foreground/75 sm:text-xl">
              FairwayIQ gives you the insights, stats, and course intelligence
              that serious golfers use to shave strokes and reach their handicap
              goals.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#signup"
                className="inline-flex items-center gap-2 rounded-xl bg-secondary px-7 py-3.5 text-base font-bold text-secondary-foreground shadow-lg transition-all hover:bg-secondary/85 hover:shadow-xl active:translate-y-px"
              >
                Start Tracking Free
                <ChevronRight className="size-4" strokeWidth={2.5} />
              </a>
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-primary-foreground/25 px-7 py-3.5 text-base font-semibold text-primary-foreground transition-all hover:border-primary-foreground/50 hover:bg-primary-foreground/10"
              >
                Watch Demo
              </a>
            </div>
          </div>
        </div>

        {/* wave divider */}
        <div className="relative h-16 w-full overflow-hidden">
          <svg
            viewBox="0 0 1440 64"
            className="absolute bottom-0 w-full"
            preserveAspectRatio="none"
            fill="white"
          >
            <path d="M0,32 C360,64 1080,0 1440,32 L1440,64 L0,64 Z" />
          </svg>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center text-center"
              >
                <dt className="text-3xl font-extrabold text-primary sm:text-4xl">
                  {s.value}
                </dt>
                <dd className="mt-1 text-sm font-medium text-muted-foreground">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="bg-muted/50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Everything your game needs
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Built for golfers who want more than just a scorecard.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="size-6" strokeWidth={1.75} />
                </div>
                <h3 className="mb-2 text-lg font-bold text-foreground">
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-secondary-foreground sm:text-4xl">
            Ready to lower your handicap?
          </h2>
          <p className="mt-4 text-lg text-secondary-foreground/75">
            Join thousands of golfers already using FairwayIQ to play their best
            golf.
          </p>
          <a
            href="#signup"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-base font-bold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:shadow-xl active:translate-y-px"
          >
            Create Free Account
            <ChevronRight className="size-4" strokeWidth={2.5} />
          </a>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-primary py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-primary-foreground/60">
              © {new Date().getFullYear()} FairwayIQ. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-primary-foreground/60">
              <a
                href="#"
                className="hover:text-primary-foreground transition-colors"
              >
                Privacy
              </a>
              <a
                href="#"
                className="hover:text-primary-foreground transition-colors"
              >
                Terms
              </a>
              <a
                href="#"
                className="hover:text-primary-foreground transition-colors"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
