export type MemberImage =
  | { kind: "placeholder" }
  | { kind: "photo"; src: string; alt: string };

export type MemberLevel = "head" | "co-head" | "member";

export interface ChapterMember {
  id: string;
  name: string;
  designation: string;
  yearOfStudy: string;
  level: MemberLevel;
  image: MemberImage;
  displayOrder: number;
}

export interface ChapterVertical {
  id: string;
  name: string;
  displayOrder: number;
  members: ChapterMember[];
}

export interface ChapterTenure {
  id: string;
  label: string;
  status: "current" | "historical";
  publicationStatus: "approved";
  displayOrder: number;
  verticals: ChapterVertical[];
}

const placeholder = { kind: "placeholder" } as const;
const MEMBER_PHOTOS: Record<string, string> = {
  "akshaya-lakshmi-s": "akshaya-lakshmi-s.jpg",
  "ananya-raman": "ananya-raman.jpeg",
  "gopika-ganesan": "gopika-ganesan.jpeg",
  "rethanya-p": "rethanya-p.jpg",
  nilaa: "nilaa-a-j.jpg",

  "darshana-n": "darshana-n.jpg",
  "isha-venkataraman": "isha-venkataraman.jpeg",

  shrika: "shrika.jpg",
  "kaviya-e": "kaviya-e.jpg",

  saranya: "saranya-senthilkumar.jpg",
  harshini: "harshini-ps.jpg",
  "abdiel-a": "abdiel-a.png",
  bhavani: "bhavani-sadasivan.jpg",

  "aakash-b": "aakash-balasubramanian.jpg",
  "aarthi-a": "aarthi-a.jpeg",
  "raghunandan-shaji": "raghunandan-shaji.jpg",
  "naren-karthik-kandasamy": "naren-karthik-kandasamy.jpeg",
  "tejaswin-bhola": "tejaswin-bhola.jpg",
  "nethra-balaji": "nethra-balaji.jfif",

  "hemnath-d": "hemnath-d.jpg",
  "shree-m": "shree-m.jpg",
  "akkshaya-kumar-r-v": "akkshaya-kumar-r-v.jpeg",
  "s-r-aadhithya": "s-r-aadhithya.jpg",
  "anagha-p": "anagha-p.jpg",
  "mantha-sai-manaswini": "mantha-sai-manaswini.jpeg",

  "yadushree-v": "yadushree-v.jpg",
  "ramanan-m": "ramanan-m.jpg",
  "balakumaran-s": "balakumaran-m.jpeg",
  "sadhana-m": "sadhana-m.png",
  "preethi-sree-m": "preethi-sree-m.jpg",

  "vijaya-raghavan-k-s": "vijaya-raghavan-k-s.jpg",
  "hrithika-s": "hrithika-s.jpg",
  "subhiksha-g": "subhiksha-g.jpeg",
  "poojashree-v": "poojashree-v.jpg",
  "ashritha-a": "ashritha-a.jpeg",

  "rhea-sankar": "rhea-sankar.jpeg",
  "madhav-subash-kesavan": "madhav-subash-kesavan.jpeg",
  "srivathsan-g": "srivathsan-g.png",
  "diya-bharath": "diya-bharath.jpeg",
  "ashwinkumar-dhanasekaran": "ashwinkumar-dhanasekaran.jpg",
  "adhiti-sudhakar": "adhiti-sudhakar.jpg",
};

const member = (
  id: string,
  name: string,
  designation: string,
  yearOfStudy: string,
  level: MemberLevel,
  displayOrder: number,
): ChapterMember => {
  const filename = MEMBER_PHOTOS[id];

  return {
    id,
    name,
    designation,
    yearOfStudy,
    level,
    image: filename
      ? {
          kind: "photo",
          src: `/images/team/team_photos_ready/${filename}`,
          alt: `${name} - ${designation}`,
        }
      : placeholder,
    displayOrder,
  };
};

export const CHAPTER_TENURES: ChapterTenure[] = [
  {
    id: "2026-2027",
    label: "2026–2027",
    status: "current",
    publicationStatus: "approved",
    displayOrder: 0,
    verticals: [
      {
        id: "office-bearers-seniors",
        name: "Office Bearers – Seniors",
        displayOrder: 0,
        members: [
          member("akshaya-lakshmi-s", "Akshaya Lakshmi S", "Chairperson", "IT – IV", "head", 0),
          member("ananya-raman", "Ananya Raman", "Secretary", "CSE – IV", "member", 1),
          member("gopika-ganesan", "Gopika Ganesan", "Treasurer", "M.Tech CSE – IV", "member", 2),
          member("rethanya-p", "Rethanya P", "Operations Head", "CSE – IV", "head", 3),
          member("nilaa", "Nilaa", "Webmaster", "IT – IV", "member", 4),
        ],
      },
      {
        id: "office-bearers-juniors",
        name: "Office Bearers – Juniors",
        displayOrder: 1,
        members: [
          member("darshana-n", "Darshana N", "Vice Chairperson", "CHEM – III", "co-head", 0),
          member("isha-venkataraman", "Isha Venkataraman", "Joint Secretary", "M.Tech CSE – III", "member", 1),
        ],
      },
      {
        id: "design-team",
        name: "Design Team",
        displayOrder: 2,
        members: [
          member("shrika", "Shrika", "Design Head", "CSE – IV", "head", 0),
          member("saranya", "Saranya", "Design Member", "CSE – III", "member", 1),
          member("harshini", "Harshini", "Design Member", "CSE – III", "member", 2),
          member("abdiel-a", "Abdiel A", "Design Member", "CSE – III", "member", 3),
          member("bhavani", "Bhavani", "Design Member", "CSE – II", "member", 4),
        ],
      },
      {
        id: "technical-team",
        name: "Technical Team",
        displayOrder: 3,
        members: [
          member("aakash-b", "Aakash B", "Technical Head", "CSE – III", "head", 0),
          member("aarthi-a", "Aarthi A", "Technical Member", "M.Tech CSE – III", "member", 1),
          member("raghunandan-shaji", "Raghunandan Shaji", "Technical Member", "CSE – III", "member", 2),
          member("naren-karthik-kandasamy", "Naren Karthik Kandasamy", "Technical Member", "M.Tech CSE – III", "member", 3),
          member("tejaswin-bhola", "Tejaswin Bhola", "Technical Member", "IT – III", "member", 4),
          member("nethra-balaji", "Nethra Balaji", "Technical Member", "CSE – II", "member", 5),
        ],
      },
      {
        id: "event-management-team",
        name: "Event Management Team",
        displayOrder: 4,
        members: [
          member("hemnath-d", "Hemnath D", "Event Management Head", "M.Tech CSE – III", "head", 0),
          member("shree-m", "Shree M", "Event Management Member", "IT – III", "member", 1),
          member("akkshaya-kumar-r-v", "Akkshaya Kumar R V", "Event Management Member", "IT – III", "member", 2),
          member("s-r-aadhithya", "S.R. Aadhithya", "Event Management Member", "M.Tech CSE – III", "member", 3),
          member("anagha-p", "Anagha P", "Event Management Member", "CSE – II", "member", 4),
          member("mantha-sai-manaswini", "Mantha Sai Manaswini", "Event Management Member", "CSE – II", "member", 5),
          member("kaviya-e", "Kaviya E", "Event Management Member", "CSE – II", "member", 6),
        ],
      },
      {
        id: "csp",
        name: "CS Pathsala",
        displayOrder: 5,
        members: [
          member("yadushree-v", "Yadushree V", "CS Pathsala Head", "CSE – IV", "head", 0),
          member("ramanan-m", "Ramanan M", "CS Pathsala Member", "CSE – IV", "member", 1),
          member("balakumaran-s", "Balakumaran S", "CS Pathsala Member", "M.Tech CSE – III", "member", 2),
          member("sadhana-m", "Sadhana M", "CS Pathsala Member", "CSE – III", "member", 3),
          member("preethi-sree-m", "Preethi Sree M", "CS Pathsala Member", "M.Tech CSE – II", "member", 4),
        ],
      },
      {
        id: "editorial-team",
        name: "Editorial Team",
        displayOrder: 6,
        members: [
          member("vijaya-raghavan-k-s", "Vijaya Raghavan K S", "Editorial Head", "M.Tech CSE – III", "head", 0),
          member("hrithika-s", "Hrithika S", "Editorial Member", "IT – IV", "member", 1),
          member("subhiksha-g", "Subhiksha G", "Editorial Member", "CSE – III", "member", 2),
          member("poojashree-v", "Poojashree V", "Editorial Member", "M.Tech CSE – III", "member", 3),
          member("ashritha-a", "Ashritha A", "Editorial Member", "CSE – II", "member", 4),
        ],
      },
      {
        id: "public-relations",
        name: "Public Relations (PR)",
        displayOrder: 7,
        members: [
          member("rhea-sankar", "Rhea Sankar", "PR Co-Head", "CSE – III", "co-head", 0),
          member("madhav-subash-kesavan", "Madhav Subash Kesavan", "PR Co-Head", "CSE – III", "co-head", 1),
          member("srivathsan-g", "Srivathsan G", "PR Member", "IT – III", "member", 2),
          member("diya-bharath", "Diya Bharath", "PR Member", "CSE – III", "member", 3),
          member("ashwinkumar-dhanasekaran", "Ashwinkumar Dhanasekaran", "PR Member", "CSE – II", "member", 4),
          member("adhiti-sudhakar", "Adhiti Sudhakar", "PR Member", "IT – II", "member", 5),
        ],
      },
    ],
  },
];

export const DEFAULT_CHAPTER_TENURE_ID = "2026-2027";
