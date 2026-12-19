import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.34em] text-crimson-2">Nexus Event · 404</p>
      <h1 className="mt-3 font-display text-[clamp(3.5rem,12vw,7.5rem)] leading-none text-bone">TIMELINE NOT FOUND</h1>
      <p className="mt-3 max-w-md text-sm text-mist">
        This branch of the Multiverse has been pruned. Return to the Sacred Timeline to continue exploring.
      </p>
      <Link
        to="/"
        className="mt-7 rounded-full bg-stark-gold px-7 py-3 text-xs font-extrabold uppercase tracking-[0.2em] text-ink transition hover:brightness-110"
      >
        Return to Main Saga
      </Link>
    </div>
  );
}
