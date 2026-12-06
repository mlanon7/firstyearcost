import type { Metadata } from 'next';
import Link from 'next/link';
import { BreadcrumbsJsonLd } from '@/components/Breadcrumbs';
import { Byline } from '@/components/Byline';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About FirstYearCost',
  description:
    'What FirstYearCost is, how the cost ranges are put together from public sources, and what the site does and does not do.',
  path: '/about',
});

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  url: 'https://firstyearcost.com/about',
  about: { '@type': 'Organization', name: 'FirstYearCost', url: 'https://firstyearcost.com/' },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <BreadcrumbsJsonLd
        items={[
          { name: 'Home', url: 'https://firstyearcost.com/' },
          { name: 'About', url: 'https://firstyearcost.com/about' },
        ]}
      />
      <section className="hero-bg">
        <div className="container-pg pt-12 pb-8 md:pt-16 md:pb-10">
          <div className="max-w-2xl">
            <p className="pill pill-teal mb-3">About</p>
            <h1 className="h1 text-ink-900">About FirstYearCost</h1>
            <Byline path="/about" />
          </div>
        </div>
      </section>

      <section className="container-pg pb-16 max-w-3xl prose-custom">
        <h2>What this site is</h2>
        <p>
          FirstYearCost is an independent planning tool for one question: what a baby is likely to
          cost in the first twelve months. Every result is a range with stated assumptions, built
          from public sources, so you can see where each number comes from and adjust it to your
          situation.
        </p>

        <h2>What it is not</h2>
        <p>
          Nothing on this site is medical, insurance, tax, legal, or financial advice. For those
          questions, talk to your pediatrician, your insurer or HR benefits team, or a licensed tax
          professional.
        </p>

        <h2>How the numbers are built</h2>
        <ul>
          <li>
            Every cost input comes from a public source (federal agencies, state program portals,
            national surveys, and dated retail price snapshots). Each source is listed with its
            review date on the <Link href="/methodology">methodology page</Link>, and the data
            files can be downloaded there.
          </li>
          <li>
            Results are planning ranges with a low, typical, and high value, not quotes or bills.
          </li>
          <li>Each page shows when its data was last reviewed.</li>
        </ul>

        <h2>What the site does not do</h2>
        <ul>
          <li>No sign-up or email is required to see any result.</li>
          <li>No contractor, provider, or lead-generation referral forms.</li>
          <li>Any affiliate link is disclosed on the page where it appears.</li>
        </ul>

        <h2>Corrections</h2>
        <p>
          If a number looks wrong or a source has changed, email{' '}
          <a href="mailto:hello@firstyearcost.com">hello@firstyearcost.com</a> with the page and
          the source you are seeing.
        </p>
      </section>
    </>
  );
}
