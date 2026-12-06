"use client";

import { ArrowRight, ExternalLink, Mail, MapPin } from "lucide-react";
import { FACET_DEFINITIONS } from "../../data/facets";
import { CHAPTER_INFO, INTEGRATIONS } from "../../data/acmwData";
import { FacetPageShell } from "../layout/FacetPageShell";

export function JoinUsPage() {
  const facet = FACET_DEFINITIONS["join-us"];
  const chapterContact = INTEGRATIONS.find((item) => item.id === "INTG-01");
  const globalMembership = INTEGRATIONS.find((item) => item.id === "INTG-03");
  const chapterEmail =
    chapterContact?.data.chapterEmail ?? "acm-w@ssn.edu.in";
  const membershipUrl =
    globalMembership?.data.membershipUrl ?? "https://www.acm.org/membership";
  const acmwGlobalUrl =
    globalMembership?.data.acmwGlobalUrl ?? "https://women.acm.org/";

  return (
    <FacetPageShell facet={facet}>
      <div className="max-w-6xl">
        <section aria-labelledby="join-us-heading" className="mb-10 sm:mb-12">
          <p className="mb-3 max-w-2xl text-sm leading-7 text-[#F5F8FA]/72 sm:text-base">
            Your next step depends on who you are and what you want to join.
          </p>
          <h2
            id="join-us-heading"
            className="max-w-3xl text-3xl leading-tight text-white sm:text-4xl"
          >
            Choose a pathway
          </h2>
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
          <section
            aria-labelledby="ssn-pathway-heading"
            className="relative border-t-2 border-[#1595D0] bg-[#101824] px-5 py-7 sm:px-8 sm:py-9"
            data-testid="ssn-membership-pathway"
          >
            <h3
              id="ssn-pathway-heading"
              className="mb-8 w-full max-w-md text-2xl leading-tight text-balance text-white sm:text-3xl"
            >
              Join the SSN chapter
            </h3>

            <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <dt className="mb-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#F5F8FA]/50">
                  Who it is for
                </dt>
                <dd className="text-base leading-7 text-[#F5F8FA]/82">
                  Students of SSN College of Engineering who want to get involved
                  with the student chapter.
                </dd>
              </div>
              <div>
                <dt className="mb-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#F5F8FA]/50">
                  Next step
                </dt>
                <dd className="text-base leading-7 text-[#F5F8FA]/82">
                  Send a chapter inquiry. This is a contact route, not an online
                  application submission.
                </dd>
              </div>
            </dl>

            <div className="mt-8 border-t border-[#F5F8FA]/10 pt-6">
              <a
                href={`mailto:${chapterEmail}?subject=SSN%20ACM-W%20Chapter%20Registration`}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#1595D0]/45 bg-[#1595D0]/14 px-5 py-3 text-sm font-semibold text-[#69C9F5] transition-colors hover:border-[#1595D0]/70 hover:bg-[#1595D0]/22 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101824]"
                data-testid="chapter-inquiry-link"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email the chapter
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <div className="mt-5 flex flex-col gap-2 text-xs text-[#F5F8FA]/58 sm:flex-row sm:items-center sm:gap-5">
                <a
                  href={`mailto:${chapterEmail}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded text-[#F5F8FA]/75 underline decoration-[#1595D0]/50 underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#1595D0]" aria-hidden="true" />
                  {chapterEmail}
                </a>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#1595D0]" aria-hidden="true" />
                  {CHAPTER_INFO.location}
                </span>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="global-pathway-heading"
            className="relative border-t-2 border-[#ED247A] bg-[#16131F] px-5 py-7 sm:px-8 sm:py-9"
            data-testid="global-membership-pathway"
          >
            <h3
              id="global-pathway-heading"
              className="mb-8 w-full max-w-md text-2xl leading-tight text-balance text-white sm:text-3xl"
            >
              ACM-W global membership
            </h3>

            <dl className="grid gap-6">
              <div>
                <dt className="mb-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#F5F8FA]/50">
                  Who it is for
                </dt>
                <dd className="text-base leading-7 text-[#F5F8FA]/82">
                  People interested in ACM membership and the wider ACM-W
                  community beyond the SSN student chapter.
                </dd>
              </div>
              <div>
                <dt className="mb-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#F5F8FA]/50">
                  Next step
                </dt>
                <dd className="text-base leading-7 text-[#F5F8FA]/82">
                  Continue to the official ACM membership portal.
                </dd>
              </div>
            </dl>

            <div className="mt-8 border-t border-[#F5F8FA]/10 pt-6">
              <a
                href={membershipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#ED247A]/45 bg-[#ED247A]/12 px-5 py-3 text-sm font-semibold text-[#F58BB7] transition-colors hover:border-[#ED247A]/70 hover:bg-[#ED247A]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED247A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16131F]"
                data-testid="global-membership-link"
              >
                Visit ACM membership
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>

              <a
                href={acmwGlobalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex min-h-[44px] w-fit items-center gap-2 rounded text-xs font-semibold text-[#F5F8FA]/72 underline decoration-[#ED247A]/50 underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED247A]"
              >
                Learn about ACM-W
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </FacetPageShell>
  );
}
