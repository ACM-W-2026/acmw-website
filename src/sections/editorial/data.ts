// Editorial & Gazette content.
//
// - Articles are draft pieces about ACM-W and women in computing and STEM,
//   written for the site preview (isSample: true, so the clipping is stamped
//   "Draft"). The chapter can edit and keep them, or replace them with
//   members' own writing. They stick to well-documented facts and claim no
//   chapter events.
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

const AUTHOR = "SSN ACM-W Editorial Desk";

const articles: Article[] = [
  {
    title: "ACM-W: a worldwide network for women in computing",
    standfirst: "What ACM's Council on Women in Computing does, and where a student chapter like ours fits in.",
    slug: "what-is-acm-w",
    cover: { ...NOTEBOOK, position: "50% 45%" },
    author: AUTHOR,
    category: "Chapter News",
    publishDate: "2026-12-01",
    body: [
      "ACM, the Association for Computing Machinery, has brought together computing students, educators and professionals since 1947. ACM-W is its Council on Women in Computing: the part of ACM that supports, celebrates and advocates for women in the field.",
      "Its work reaches from classrooms to research labs. ACM-W helps students attend research conferences, recognises the achievements of women in computing, and supports regional Celebrations of Women in Computing, where students meet, present their work and find mentors.",
      { type: "quote", text: "A chapter is only as strong as the people who show up, so come to one event and bring a friend.", attribution: "The Editorial Desk" },
      "Much of this happens through student chapters, run by students at universities around the world. Each chapter shapes its own programme: talks, workshops, coding contests, mentoring and outreach to school students.",
      { type: "image", image: DESK, caption: "Every chapter starts with a few people and a plan.", size: "wide" },
      "In India, ACM-W India brings chapters together through national initiatives such as the Lady Ada programming contest, which featured in our September 2025 Gazette.",
      "SSN ACM-W is one of these student chapters. The Gazette is our monthly round-up of internships, fellowships and scholarships, and these features are where we tell the stories of the women who shaped computing. Everyone is welcome: the best way to join in is simply to turn up.",
    ],
    tags: ["acm-w", "community"],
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
    title: "Kalpana Chawla: from Karnal to the stars",
    standfirst: "An aerospace engineer who modelled airflow on computers, then flew on the Space Shuttle.",
    slug: "kalpana-chawla",
    cover: {
      src: "/assets/editorial/samples/kalpana-chawla.webp",
      alt: "Portrait of astronaut Kalpana Chawla in an orange launch suit, in front of a flag",
      credit: "Photo: NASA / public domain, via Wikimedia Commons",
      position: "55% 22%",
    },
    author: AUTHOR,
    category: "Editorial",
    publishDate: "2026-11-14",
    body: [
      "Kalpana Chawla grew up in Karnal, Haryana, fascinated by aeroplanes. She studied aeronautical engineering at Punjab Engineering College in Chandigarh, graduating in 1982, when very few women chose the subject.",
      "She went on to a master's degree at the University of Texas at Arlington and a PhD in aerospace engineering at the University of Colorado Boulder in 1988. At NASA's Ames Research Center she worked on computational fluid dynamics: using computers to simulate how air flows around aircraft.",
      { type: "quote", text: "The path from dreams to success does exist. May you have the vision to find it, the courage to get on to it, and the perseverance to follow it.", attribution: "Attributed to Kalpana Chawla" },
      "NASA selected her as an astronaut in 1994. In November 1997 she flew on Space Shuttle Columbia as a mission specialist and robotic arm operator on STS-87, becoming the first woman of Indian origin in space.",
      "Her second mission, STS-107, launched in January 2003 and carried out dozens of experiments. On 1 February 2003, Columbia broke apart as it returned to Earth, and all seven crew members were lost.",
      "She spent about 30 days in space across her two flights. India named its first dedicated weather satellite Kalpana-1 in her honour, and students across the country still grow up hearing her story.",
    ],
    tags: ["space", "women-in-stem"],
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
