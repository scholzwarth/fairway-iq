import { RootLayout } from "@/components/layouts/root-layout";

export function Landing() {
  return (
    <RootLayout>
      <div className="container py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            FairwayIQ
          </h2>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Discover, compare, and understand public golf courses through
            intelligent maps and data-rich dashboards.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <a
              href="#"
              className="rounded-md bg-primary px-3.5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Explore Courses
            </a>
            <a
              href="#"
              className="text-sm font-semibold leading-6 text-foreground"
            >
              Learn more <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </RootLayout>
  );
}
