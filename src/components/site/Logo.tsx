import { Link } from "@tanstack/react-router";
export function Logo() {
  return (
    <Link to="/" className="group flex items-baseline gap-1" aria-label="TEERU home">
      <span className="font-display text-2xl font-semibold tracking-[0.32em] text-gold">TEERU</span>
      <span className="size-1.5 rounded-full bg-accent transition-transform group-hover:scale-150" aria-hidden />
    </Link>
  );
}
