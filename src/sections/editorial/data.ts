// Editorial & Gazette content.
//
// - Articles are SAMPLE placeholders (isSample: true) until the chapter
//   supplies real blogs, editorials and news. They are labelled on the page.
// - Gazette issues are the five real, published chapter newsletters
//   (same records and PDFs as the chapter archive in feature/website-transfer).
//
// These functions are async on purpose: when Sanity is set up, only the
// insides of these functions need to change, not the pages that call them.

import type { Article, GazetteIssue } from "./types";

const PLACEHOLDER_PARAGRAPHS = [
  "This is placeholder text. It shows how a real article will look once the chapter publishes it through the content dashboard.",
  "Articles can be short reflections or longer pieces with several sections. Paragraphs are kept to a comfortable reading width so longer stories stay easy to follow on any screen.",
  "When real content is ready, this sample will be replaced with the author's own words, a cover photograph and accurate details.",
];

const sampleArticles: Article[] = [
  {
    title: "Why we write: notes from the editorial desk",
    slug: "why-we-write",
    author: "Sample Author",
    category: "Editorial",
    publishDate: "2026-11-20",
    body: PLACEHOLDER_PARAGRAPHS,
    tags: ["community", "writing"],
    isSample: true,
  },
  {
    title: "A first-timer's guide to surviving a 24-hour hackathon",
    slug: "first-hackathon-guide",
    author: "Sample Author",
    category: "Blog",
    publishDate: "2026-11-12",
    body: PLACEHOLDER_PARAGRAPHS,
    tags: ["hackathons", "tips"],
    isSample: true,
  },
  {
    title: "Chapter roundup: what we did this month",
    slug: "chapter-roundup",
    author: "Sample Author",
    category: "Chapter News",
    publishDate: "2026-11-02",
    body: PLACEHOLDER_PARAGRAPHS,
    tags: ["news"],
    isSample: true,
  },
  {
    title: "Learning to love debugging",
    slug: "learning-to-love-debugging",
    author: "Sample Author",
    category: "Blog",
    publishDate: "2026-10-24",
    body: PLACEHOLDER_PARAGRAPHS,
    tags: ["programming", "learning"],
    isSample: true,
  },
  {
    title: "On mentorship and passing the thread forward",
    slug: "on-mentorship",
    author: "Sample Author",
    category: "Editorial",
    publishDate: "2026-10-10",
    body: PLACEHOLDER_PARAGRAPHS,
    tags: ["mentorship", "community"],
    isSample: true,
  },
  {
    title: "New committee members join the chapter",
    slug: "new-committee-members",
    author: "Sample Author",
    category: "Chapter News",
    publishDate: "2026-09-28",
    body: PLACEHOLDER_PARAGRAPHS,
    tags: ["news", "team"],
    isSample: true,
  },
];

const gazetteIssues: GazetteIssue[] = [
  {
    issueTitle: "March 2026 Edition",
    volume: "Vol 5.0",
    month: 3,
    year: 2026,
    summary: "Scholarships, internships and global research opportunities.",
    highlights: [
      "A*STAR Singapore: Singapore International Pre-Graduate Award (SIPGA)",
      "IIT Bhubaneswar: Summer Research Internship Programme",
      "French Government: Charpak Master's Scholarship",
    ],
    tags: ["Scholarships", "Internships", "Global"],
    featured: true,
    pdfUrl: "/assets/SSN ACM-W Newsletter March 2026 (1).pdf",
  },
  {
    issueTitle: "February 2026 Edition",
    volume: "Vol 4.0",
    month: 2,
    year: 2026,
    summary: "Research fellowships in India and abroad, including robotics.",
    highlights: [
      "IIT Madras: Summer Fellowship Programme (SFP)",
      "Caltech (USA): Summer Undergraduate Research Fellowship (SURF)",
      "IISc Bangalore: Centre for Networked Intelligence (CNI) Internship",
      "ETH Zurich (Switzerland): Robotics Student Fellowship",
    ],
    tags: ["Research", "Fellowships", "Robotics"],
    pdfUrl: "/assets/SSN ACM-W Newsletter February 2026.pdf",
  },
  {
    issueTitle: "January 2026 Edition",
    volume: "Vol 3.0",
    month: 1,
    year: 2026,
    summary: "Space science, domestic research and international awards.",
    highlights: [
      "ISRO: Student Project Trainee Scheme",
      "SNU Chennai: Research Internship",
      "Mitacs Globalink (Canada): Research Award",
    ],
    tags: ["Space Science", "Domestic Research", "International"],
    pdfUrl: "/assets/SSN ACM-W Newsletter January 2026.pdf",
  },
  {
    issueTitle: "December 2025 Edition",
    volume: "Vol 2.0",
    month: 12,
    year: 2025,
    summary: "Fully funded research programmes, from CERN to complexity science.",
    highlights: [
      "NUS (Singapore): IRIS Fully Funded Research Programme",
      "CERN (Switzerland): CERN Summer Student Programme 2026",
      "Santa Fe Institute (USA): Undergraduate Complexity Research (UCR)",
      "IISc Bangalore: CNI Research Internship",
    ],
    tags: ["CERN", "Singapore", "Complexity Science"],
    pdfUrl: "/assets/SSN ACM-W_December_2025.pdf",
  },
  {
    issueTitle: "September 2025 Edition (Inaugural Issue)",
    volume: "Vol 1.0",
    month: 9,
    year: 2025,
    summary: "The first issue: internships, contests and research placements.",
    highlights: [
      "Google: Application Engineering Intern (Winter 2026)",
      "ACM-W India: Lady Ada National Programming Contest",
      "Tata Crucible: Campus Quiz 2025",
      "OIST (Japan): Research Internship",
    ],
    tags: ["Google", "ACM-W India", "OIST Japan"],
    pdfUrl: "/assets/SSN ACM-W Newsletter September 2025.pdf",
  },
];

/** All articles, newest first. */
export async function getArticles(): Promise<Article[]> {
  return [...sampleArticles].sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  return sampleArticles.find((article) => article.slug === slug);
}

/** All Gazette issues, newest first. */
export async function getGazetteIssues(): Promise<GazetteIssue[]> {
  return [...gazetteIssues].sort((a, b) => b.year - a.year || b.month - a.month);
}
