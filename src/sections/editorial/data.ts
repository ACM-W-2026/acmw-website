// Editorial & Gazette content.
//
// - Articles are SAMPLE placeholders (isSample: true) until the chapter
//   supplies real blogs, editorials and news. They are labelled on the page.
// - Gazette issues are the five real, published chapter newsletters
//   (same records and PDFs as the chapter archive in feature/website-transfer).
//
// These functions are async on purpose: when Sanity is set up, only the
// insides of these functions need to change, not the pages that call them.

import type { Article, ArticleBlock, CoverImage, GazetteIssue } from "./types";

// Sample photos, so the layout can be judged with real imagery. They are
// free-to-use Unsplash photos (Unsplash License) and must be swapped for the
// chapter's own photos together with the sample articles.
const sampleCover = (slug: string, alt: string, photographer: string): CoverImage => ({
  src: `/assets/editorial/samples/${slug}.webp`,
  alt,
  credit: `Sample photo: ${photographer} / Unsplash`,
});

const INLINE_PHOTOS: CoverImage[] = [
  sampleCover("inline-desk", "Magazines, notebooks and pencils spread across a desk", "Aleks Dorohovich"),
  sampleCover("inline-pages", "A wall covered in open book pages", "Patrick Tomasso"),
  sampleCover("inline-notebook", "A laptop beside an open notebook on a wooden table", "Galymzhan Abdugalimov"),
  sampleCover("inline-cafe", "A coffee cup on a long wooden table in a quiet cafe", "Luke Chesser"),
];

// Placeholder body showing every kind of block an article can use. `n` picks
// which sample photos appear, so different articles don't look identical.
const placeholderBody = (n: number): ArticleBlock[] => [
  "This is placeholder text. It shows how a real article will look once the chapter publishes it through the content dashboard.",
  "Articles can be short reflections or longer pieces with several sections. Paragraphs are kept to a comfortable reading width so longer stories stay easy to follow on any screen.",
  { type: "quote", text: "A pull quote lifts one line out of the story, so even a reader who skims catches its heart.", attribution: "Sample pull quote" },
  "Writers can place photos between paragraphs: a wide one that sits just beyond the edges of the text, or a full-width one that spans the screen for the big moments.",
  { type: "image", image: INLINE_PHOTOS[n % 4], caption: "A wide photo sits just beyond the text column.", size: "wide" },
  "Every photo carries a short caption and the photographer's credit, so images are always properly attributed.",
  "Longer pieces can use more than one pull quote, and photos can appear wherever they help the story along.",
  { type: "image", image: INLINE_PHOTOS[(n + 1) % 4], caption: "A full-width photo for the big moments.", size: "full" },
  "When real content is ready, this sample will be replaced with the author's own words, photographs and accurate details.",
];

const sampleArticles: Article[] = [  {
    title: "Why we write: notes from the editorial desk",
    slug: "why-we-write",
    cover: sampleCover("why-we-write", "Close-up of the keys of a vintage typewriter", "Sergey Zolkin"),
    author: "Sample Author",
    category: "Editorial",
    publishDate: "2026-11-20",
    body: placeholderBody(0),
    tags: ["community", "writing"],
    isSample: true,
  },
  {
    title: "A first-timer's guide to surviving a 24-hour hackathon",
    slug: "first-hackathon-guide",
    cover: sampleCover("first-hackathon-guide", "A student typing on a laptop at a wooden table", "Alejandro Escamilla"),
    author: "Sample Author",
    category: "Blog",
    publishDate: "2026-11-12",
    body: placeholderBody(1),
    tags: ["hackathons", "tips"],
    isSample: true,
  },
  {
    title: "Chapter roundup: what we did this month",
    slug: "chapter-roundup",
    cover: sampleCover("chapter-roundup", "People taking notes together around a table", "Alejandro Escamilla"),
    author: "Sample Author",
    category: "Chapter News",
    publishDate: "2026-11-02",
    body: placeholderBody(2),
    tags: ["news"],
    isSample: true,
  },
  {
    title: "Learning to love debugging",
    slug: "learning-to-love-debugging",
    cover: sampleCover("learning-to-love-debugging", "A hand on a mouse beside a keyboard, in black and white", "Rayi Christian Wicaksono"),
    author: "Sample Author",
    category: "Blog",
    publishDate: "2026-10-24",
    body: placeholderBody(3),
    tags: ["programming", "learning"],
    isSample: true,
  },
  {
    title: "On mentorship and passing the thread forward",
    slug: "on-mentorship",
    cover: sampleCover("on-mentorship", "Two people sitting in tall grass, talking", "Scott Webb"),
    author: "Sample Author",
    category: "Editorial",
    publishDate: "2026-10-10",
    body: placeholderBody(4),
    tags: ["mentorship", "community"],
    isSample: true,
  },
  {
    title: "New committee members join the chapter",
    slug: "new-committee-members",
    cover: sampleCover("new-committee-members", "A person holding a lit sparkler", "Morgan Sessions"),
    author: "Sample Author",
    category: "Chapter News",
    publishDate: "2026-09-28",
    body: placeholderBody(5),
    tags: ["news", "team"],
    isSample: true,
  },
];

// Page images were rendered from each issue's PDF (page 1 doubles as the cover).
const gazettePages = (issue: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/assets/editorial/gazette/${issue}/page-${String(i + 1).padStart(2, "0")}.webp`);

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
    pages: gazettePages("2026-03", 9),
    cover: { src: "/assets/editorial/gazette/2026-03/page-01.webp", alt: "Front page of the March 2026 SSN ACM-W newsletter" },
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
    pages: gazettePages("2026-02", 10),
    cover: { src: "/assets/editorial/gazette/2026-02/page-01.webp", alt: "Front page of the February 2026 SSN ACM-W newsletter" },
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
    pages: gazettePages("2026-01", 6),
    cover: { src: "/assets/editorial/gazette/2026-01/page-01.webp", alt: "Front page of the January 2026 SSN ACM-W newsletter" },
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
    pages: gazettePages("2025-12", 6),
    cover: { src: "/assets/editorial/gazette/2025-12/page-01.webp", alt: "Front page of the December 2025 SSN ACM-W newsletter" },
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
    pages: gazettePages("2025-09", 6),
    cover: { src: "/assets/editorial/gazette/2025-09/page-01.webp", alt: "Front page of the September 2025 SSN ACM-W newsletter" },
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
