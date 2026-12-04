// Editorial & Gazette content.
//
// - Articles are draft pieces written for the site preview (isSample: true,
//   so the article page labels them). The chapter can edit and keep them,
//   or replace them with members' own writing. They avoid claiming any
//   chapter event that did not happen; history pieces stick to known facts.
// - Gazette issues are the five real, published chapter newsletters
//   (same records and PDFs as the chapter archive in feature/website-transfer).
//
// These functions are async on purpose: when Sanity is set up, only the
// insides of these functions need to change, not the pages that call them.

import type { Article, CoverImage, GazetteIssue } from "./types";

// Photos are free-to-use Unsplash photos (Unsplash License) or public-domain
// portraits from Wikimedia Commons; each carries its credit.
const unsplash = (file: string, alt: string, photographer: string): CoverImage => ({
  src: `/assets/editorial/samples/${file}.webp`,
  alt,
  credit: `Photo: ${photographer} / Unsplash`,
});

const DESK = unsplash("inline-desk", "Magazines, notebooks and pencils spread across a desk", "Aleks Dorohovich");
const PAGES = unsplash("inline-pages", "A wall covered in open book pages", "Patrick Tomasso");
const NOTEBOOK = unsplash("inline-notebook", "A laptop beside an open notebook on a wooden table", "Galymzhan Abdugalimov");
const CAFE = unsplash("inline-cafe", "A coffee cup on a long wooden table in a quiet cafe", "Luke Chesser");
const LAPTOP = unsplash("first-hackathon-guide", "A student typing on a laptop at a wooden table", "Alejandro Escamilla");

const AUTHOR = "SSN ACM-W Editorial Desk";

const articles: Article[] = [
  {
    title: "The Gazette is now a book you can flip through",
    standfirst: "Every edition of our monthly newsletter, on one page, with pages that turn.",
    slug: "gazette-goes-digital",
    cover: { ...DESK, position: "50% 40%" },
    author: AUTHOR,
    category: "Chapter News",
    publishDate: "2026-12-01",
    body: [
      "Since its first issue in September 2025, the Gazette has been the chapter's monthly round-up of opportunities: internships, research fellowships, scholarships and contests, gathered in one place so that nobody misses a deadline.",
      "Until now each edition lived as a PDF. From this month, every issue sits on the Editorial & Gazette page of our website, where the editions are arranged on a sphere you can turn. Pick an edition, open it, and its pages turn like a real book: drag a corner, click a page or use the arrow keys.",
      { type: "quote", text: "One page, every edition, and nothing to download unless you want to.", attribution: "The Editorial Desk" },
      "The five editions so far cover a lot of ground, from ISRO's Student Project Trainee Scheme and the IIT Madras Summer Fellowship Programme to the CERN Summer Student Programme and Mitacs Globalink in Canada.",
      "Each issue is still available as a PDF too, one click from the reader, for anyone who prefers to save or print it.",
      "Have an opportunity the next issue should carry? Tell the editorial team. The Gazette is written for the chapter, and the best tips usually come from members.",
    ],
    tags: ["gazette", "chapter"],
    isSample: true,
  },
  {
    title: "Grace Hopper, the admiral who taught computers to read English",
    standfirst: "She built one of the first compilers when experts said computers could only do arithmetic.",
    slug: "grace-hopper",
    cover: {
      src: "/assets/editorial/samples/grace-hopper.webp",
      alt: "Portrait of Commodore Grace Hopper in US Navy uniform, arms folded, in front of a flag",
      credit: "Photo: James S. Davis, US Navy / public domain, via Wikimedia Commons",
      position: "70% 22%",
    },
    author: AUTHOR,
    category: "Editorial",
    publishDate: "2026-11-28",
    body: [
      "Grace Murray Hopper was born in New York on 9 December 1906. She earned a PhD in mathematics from Yale in 1934 and was teaching at Vassar College when the Second World War began.",
      "In 1943 she joined the US Naval Reserve and was sent to Harvard to program the Mark I, one of the earliest large-scale computers. It was there, on the Mark II in 1947, that her team found a moth trapped in a relay and taped it into the logbook as the \"first actual case of bug being found\". Hopper loved telling the story, and it helped make \"debugging\" part of every programmer's vocabulary.",
      "Her biggest idea was that people should be able to write programs in words rather than machine code. In 1952 she produced the A-0 system, often described as one of the first compilers. Her later language, FLOW-MATIC, used English-like commands and strongly influenced COBOL, a language still running in banks and governments today.",
      { type: "quote", text: "The most dangerous phrase in the language is, \"We've always done it this way.\"", attribution: "Attributed to Grace Hopper" },
      "Hopper was famous for making ideas tangible. To explain a nanosecond she handed out pieces of wire about 30 centimetres long: the distance light travels in a billionth of a second.",
      "She retired from the Navy in 1986 as a Rear Admiral, at 79 one of its oldest serving officers. Today her name is on the Grace Hopper Celebration, a large annual gathering of women in computing, and on ACM's Grace Murray Hopper Award for young computer scientists.",
    ],
    tags: ["history", "women-in-computing"],
    isSample: true,
  },
  {
    title: "Five things to know before your first hackathon",
    standfirst: "You don't need to be an expert. You need a small idea, a team and some sleep.",
    slug: "first-hackathon",
    cover: LAPTOP,
    author: AUTHOR,
    category: "Blog",
    publishDate: "2026-11-14",
    body: [
      "Hackathons can look intimidating from the outside: a room full of laptops, people who seem to know exactly what they are doing, and a clock counting down. The truth is that most teams are figuring it out as they go. Here are five things that make a first hackathon much easier.",
      "1. Pick a small problem. The best projects solve one thing well. A working demo of a simple idea beats an ambitious plan that never runs.",
      "2. Decide roles early. Agree who handles the interface, the logic and the presentation in the first hour, and check in with each other every few hours.",
      { type: "image", image: NOTEBOOK, caption: "Sketch the idea on paper before anyone writes code.", size: "wide" },
      "3. Make it run early, then make it better. Get something on screen within the first few hours, save your work often and keep a version that works.",
      { type: "quote", text: "A working demo of a simple idea beats an ambitious plan that never runs.", attribution: "Hackathon rule of thumb" },
      "4. Rest. Tired people write bugs. A short sleep or a proper meal usually saves more time than it costs.",
      "5. Practise the demo. Judges see many projects in a short time. Show the problem, show your solution working, and keep it under three minutes.",
      { type: "image", image: CAFE, caption: "Breaks count as work too.", size: "full" },
      "And whether or not you win, you leave with new skills, new friends and a project to talk about. That is a good weekend.",
    ],
    tags: ["hackathons", "tips"],
    isSample: true,
  },
  {
    title: "Ada Lovelace and the first published computer program",
    standfirst: "In 1843 she saw that a calculating machine could work with far more than numbers.",
    slug: "ada-lovelace",
    cover: {
      src: "/assets/editorial/samples/ada-lovelace.webp",
      alt: "Watercolour portrait of Ada Lovelace in a white gown, holding a fan",
      credit: "Portrait: Alfred Edward Chalon, about 1840 / public domain, via Wikimedia Commons",
      position: "50% 18%",
    },
    author: AUTHOR,
    category: "Editorial",
    publishDate: "2026-10-13",
    body: [
      "Today is Ada Lovelace Day, held on the second Tuesday of every October to celebrate the achievements of women in science, technology, engineering and mathematics. It is a good moment to remember why her name is attached to it.",
      "Augusta Ada King, Countess of Lovelace, was born in London in 1815. Her mother made sure she studied mathematics, and at 17 she met Charles Babbage, the inventor who was designing a mechanical computer called the Analytical Engine.",
      "In 1843 Lovelace translated an Italian engineer's article about the Engine into English and added her own notes, which ended up about three times longer than the article itself. The last of them, Note G, sets out step by step how the Engine could calculate Bernoulli numbers. It is often called the first published computer program.",
      { type: "quote", text: "The Analytical Engine weaves algebraic patterns just as the Jacquard-loom weaves flowers and leaves.", attribution: "Ada Lovelace, 1843" },
      "Her deeper insight was that the Engine need not be limited to arithmetic. If music or other ideas could be expressed as symbols, she wrote, the machine might work with those too. That is very close to how we think about computers today.",
      { type: "image", image: PAGES, caption: "Her notes ran to roughly three times the length of the article they annotated.", size: "wide" },
      "The Engine was never built in her lifetime, and Lovelace died in 1852 at just 36. More than a century later, the US Department of Defense named its Ada programming language after her, and ACM-W India's Lady Ada programming contest carries her name for students today.",
    ],
    tags: ["history", "women-in-computing"],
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
  return [...articles].sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  return articles.find((article) => article.slug === slug);
}

/** All Gazette issues, newest first. */
export async function getGazetteIssues(): Promise<GazetteIssue[]> {
  return [...gazetteIssues].sort((a, b) => b.year - a.year || b.month - a.month);
}
