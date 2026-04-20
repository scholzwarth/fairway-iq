import { useState } from "react";
import { Flag, Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "#" },
  { label: "Courses", href: "#courses" },
  { label: "Leaderboard", href: "#leaderboard" },
  { label: "My Game", href: "#my-game" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center justify-center rounded-full bg-secondary p-1.5">
              <Flag className="size-4 text-primary" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Fairway<span className="text-secondary">IQ</span>
            </span>
          </a>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="#login"
              className="rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors"
            >
              Sign In
            </a>
            <a
              href="#signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition-all hover:bg-secondary/85 active:translate-y-px"
            >
              Get Started
              <ChevronDown className="size-3.5 -rotate-90" strokeWidth={2.5} />
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden rounded-md p-2 text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-200",
          mobileOpen
            ? "max-h-96 border-t border-primary-foreground/10"
            : "max-h-0",
        )}
      >
        <div className="flex flex-col gap-0.5 px-4 py-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="mt-2 flex flex-col gap-2 border-t border-primary-foreground/10 pt-3">
            <a
              href="#login"
              className="rounded-md px-3 py-2 text-center text-sm font-medium text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors"
            >
              Sign In
            </a>
            <a
              href="#signup"
              className="rounded-lg bg-secondary px-4 py-2 text-center text-sm font-semibold text-secondary-foreground hover:bg-secondary/85 transition-colors"
            >
              Get Started
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
