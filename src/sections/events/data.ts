import type { EventRecord } from "./types";

/**
 * Interim event records — to be replaced by Sanity content.
 *
 * Sources:
 * - EVNT-02 (Code in Tandem) and EVNT-03 (WISE): the official event reports
 *   in public/assets. These override the content ledger, which had the wrong
 *   date for Code in Tandem. Photos are the ones published in those reports.
 * - EVNT-01 and EVNT-04: the team's content ledger (no report available).
 * Deliberately NOT included, because the ledger gates them pending council
 * approval: the YŪGO'26 prize pool, winner rankings and winner photographs.
 * Student coordinators named in the reports are left out on purpose.
 * Do not add dates, venues or numbers that aren't in a source above.
 */
export const EVENTS: EventRecord[] = [
  {
    id: "EVNT-01",
    slug: "yugo-2026",
    title: "YŪGO’26",
    edition: "2026 Edition",
    kind: "flagship",
    format: "24-hour hackathon",
    scale: "National",
    status: "past",
    date: { year: 2026, month: 2 },
    summary:
      "Our flagship 24-hour national hackathon, bringing students from across the country together to solve real-world problems in Healthcare and AI for Accessibility.",
    body: [
      "YŪGO’26 is the chapter’s flagship event: a 24-hour national hackathon focused on real-world problems in Healthcare and AI for Accessibility.",
      "Teams worked across hardware–software convergence tracks with mentorship from industry practitioners, and their work was evaluated by faculty and domain experts.",
    ],
    highlights: [
      "Hardware–software convergence tracks",
      "Mentorship from industry practitioners",
      "Technical evaluation by faculty and domain experts",
    ],
    focus: ["Healthcare", "AI for Accessibility"],
    gallery: [],
    featured: true,
  },
  {
    id: "EVNT-03",
    slug: "womens-day-2026",
    title: "WISE",
    edition: "Women’s Day 2026",
    kind: "celebration",
    format: "Talk and AdZap challenge",
    partner: "IEEE WIE SSN",
    status: "past",
    date: { year: 2026, month: 3, day: 9 },
    time: "From 11 AM",
    venue: "CSE Seminar Hall",
    summary:
      "Women in Innovation, Science and Excellence: our International Women’s Day celebration with IEEE WIE SSN, built around a Trailblazers in Tech talk and the AdZap challenge.",
    body: [
      "IEEE Women in Engineering SSN and ACM-W SSN came together on 9 March 2026 for WISE (Women in Innovation, Science and Excellence), the flagship event of their International Women’s Day celebrations.",
      "The programme paired Trailblazers in Tech, a talk by Maria Subi Rajan, with AdZap, held in the CSE Seminar Hall from 11 AM.",
    ],
    highlights: [
      "Trailblazers in Tech, a talk by Maria Subi Rajan",
      "The AdZap challenge",
      "Organised with IEEE Women in Engineering, SSN",
    ],
    cover: {
      src: "/assets/events/womens-day-2026/speaker.webp",
      alt: "Maria Subi Rajan speaking into a microphone in front of a projected slide",
      width: 1200,
      height: 1600,
      caption: "Maria Subi Rajan at WISE",
      focus: "60% 30%",
    },
    gallery: [
      {
        src: "/assets/events/womens-day-2026/speaker.webp",
        alt: "Maria Subi Rajan speaking into a microphone in front of a projected slide",
        width: 1200,
        height: 1600,
        caption: "Trailblazers in Tech",
        focus: "60% 30%",
      },
      {
        src: "/assets/events/womens-day-2026/token-of-honour.webp",
        alt: "Maria Subi Rajan receiving a token of honour plaque in the seminar hall",
        width: 1100,
        height: 1954,
        caption: "A token of honour for the speaker",
        focus: "50% 55%",
      },
    ],
    report: {
      title: "Official WISE event report",
      href: "/assets/Womens-Day-Event-Report.pdf",
      meta: "PDF · 723 KB",
    },
  },
  {
    id: "EVNT-02",
    slug: "code-in-tandem-2026",
    title: "Code in Tandem",
    edition: "Successor to the Triwizard Tournament",
    kind: "contest",
    format: "Pair coding contest",
    scale: "All years and departments",
    status: "past",
    date: { year: 2026, month: 1, day: 12 },
    time: "1:30 – 3:30 PM",
    venue: "CSE Seminar Hall",
    summary:
      "Eleven teams of two, swapping laptops every fifteen minutes without saying a word, until a final round where they could finally talk.",
    body: [
      "Code in Tandem ran on 12 January 2026 in the CSE Seminar Hall, picking up where last year’s Triwizard Tournament left off. Eleven teams of two took part, open to students from every year and department.",
      "The contest ran in four 15-minute slots. In each team one member took a data-structures-and-algorithms problem while the other took a development task: a Goblet of Fire themed frontend, or the server logic for a password manager.",
      "For the first three slots partners couldn’t communicate at all and had to swap laptops when each slot ended, picking up each other’s half-finished work. In the last slot they could finally work together, to debug and polish what they had built.",
    ],
    highlights: [
      "11 teams of two",
      "Silent laptop swaps every 15 minutes",
      "A DSA problem and a dev task in every team",
      "One final slot to work together",
    ],
    cover: {
      src: "/assets/events/code-in-tandem-2026/seminar-hall.webp",
      alt: "Participants working on laptops across the rows of the CSE Seminar Hall",
      width: 1280,
      height: 720,
      caption: "Heads down in the CSE Seminar Hall",
      focus: "50% 70%",
    },
    gallery: [
      {
        src: "/assets/events/code-in-tandem-2026/seminar-hall.webp",
        alt: "Participants working on laptops across the rows of the CSE Seminar Hall",
        width: 1280,
        height: 720,
        caption: "Heads down in the CSE Seminar Hall",
        focus: "50% 70%",
      },
    ],
    report: {
      title: "Official Code in Tandem event report",
      href: "/assets/3 - ACM-W Code in Tandem - Event Report.pdf",
      meta: "PDF · 231 KB",
    },
  },
  {
    id: "EVNT-04",
    slug: "computational-thinking-workshop",
    title: "Computational Thinking Workshop",
    edition: "CS Pathshala Outreach",
    kind: "workshop",
    format: "Hands-on, unplugged workshop",
    scale: "Regional school network",
    status: "ongoing",
    date: null,
    schedule: "Held periodically",
    summary:
      "Hands-on computational thinking modules that introduce school students to algorithmic ideas through tactile, unplugged problem-solving.",
    body: [
      "Run with ACM India’s CS Pathshala initiative, these workshops introduce school students to algorithmic thinking without screens.",
      "Students work through logic puzzles, pattern-recognition and decomposition games, and other unplugged activities that build problem-solving habits.",
    ],
    highlights: [
      "Unplugged computing activities and logic puzzles",
      "Pattern recognition and decomposition games",
      "Interactive algorithmic thinking exercises",
    ],
    gallery: [],
    relatedRegion: {
      label: "CS Pathshala & Outreach",
      note: "Photographs from school sessions are never published without consent, in line with the chapter’s child-privacy policy.",
    },
  },
];

/** Official channels where new events are announced (ledger INTG-02). */
export const ANNOUNCEMENT_CHANNELS = [
  { label: "Instagram", handle: "@acmw__ssn", href: "https://www.instagram.com/acmw__ssn/" },
  {
    label: "LinkedIn",
    handle: "SSN ACM-W Student Chapter",
    href: "https://www.linkedin.com/company/ssn-acm-w-student-chapter",
  },
] as const;
