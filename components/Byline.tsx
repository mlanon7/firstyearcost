import Link from 'next/link';
import { formatReviewDate, reviewDateFor } from '@/lib/reviewDates';

// "Last reviewed" line, placed directly under each page's H1.
// The date comes from lib/reviewDates.ts, the same map that feeds the sitemap
// and JSON-LD dateModified, so the three can never disagree.
// Deliberately carries no personal name (owner decision, 2026-12-06).
export function Byline({ path, className = 'mt-3' }: { path: string; className?: string }) {
  const iso = reviewDateFor(path);
  return (
    <p className={`${className} text-sm text-ink-600`}>
      Last reviewed <time dateTime={iso}>{formatReviewDate(iso)}</time>
      <span aria-hidden="true" className="mx-1.5 text-ink-300">·</span>
      <Link
        href="/methodology"
        className="underline decoration-ink-200 underline-offset-2 hover:decoration-ink-500"
      >
        How we build these numbers
      </Link>
    </p>
  );
}
