type Photo = {
  label: string;
  src?: `/assets/${string}`;
  alt?: string;
  position?: string;
};

export const photos = {
  campus: {
    label: "SSN campus",
    src: "/assets/about/campus-fountain.webp",
    alt: "A fountain beneath pink flowering trees.",
    position: "50% 32%",
  },
  inauguration: { label: "Chapter inauguration" },
  gathering: { label: "First chapter gathering" },
  earlySession: { label: "Early technical session" },
  build: {
    label: "Students building together",
    src: "/assets/events/yugo-2026/yugo-group.webp",
    alt: "A group poses in front of the YŪGO’26 event backdrop.",
    position: "50% 45%",
  },
  celebrate: {
    label: "WISE or Women’s Day",
    src: "/assets/events/womens-day-2026/wise-talk.webp",
    alt: "A speaker addresses attendees during WISE.",
    position: "50% 55%",
  },
  support: { label: "Peer learning or mentorship" },
  community: {
    label: "Chapter group portrait",
    src: "/assets/about/chapter-community.jpeg",
    alt: "SSN ACM-W chapter members gathered for a group photo on campus.",
    position: "50% 100%",
  },
} satisfies Record<string, Photo>;

export type AboutPhoto = Photo;

export const milestones = [
  { year: "1947", name: "ACM", description: "A global society advancing computing research and practice.", source: "https://history.acm.org/projects-and-initiatives/fellowships/" },
  { year: "1993", name: "ACM-W", description: "ACM establishes its committee dedicated to women in computing.", source: "https://books.acm.org/images/uploads/pdfs/2024_Catalog_Books_NEW2.pdf#page=3" },
  { year: "2008", name: "ACM-W India", description: "A regional chapter supports women in computing across India.", source: "https://event.india.acm.org/ladyada/home/" },
  { year: "2018", name: "SSN ACM-W", description: "The student chapter brings the mission to SSN.", source: "#our-beginning" },
] as const;

export const activities = [
  { id: "build", title: "Build.", description: "YŪGO, Code in Tandem and student projects turn ideas into practice.", link: "Projects & Research", href: "/projects" },
  { id: "celebrate", title: "Celebrate.", description: "WISE and Women’s Day events recognise women’s work in computing.", link: "Events & Experiences", href: "/events" },
  { id: "support", title: "Support.", description: "Peer learning and the chapter Gazette help knowledge travel further.", link: "Read the Gazette", href: "/editorial" },
] as const;
