import Image from "next/image";
import type { ChapterMember, ChapterVertical } from "@/data/chapterTeam";

const showPhotographs = true;
const portraitPositions: Record<string, string> = {
  "akkshaya-kumar-r-v": "right center",
  "akshaya-lakshmi-s": "center 20%",
  "aarthi-a": "center 60%",
  "ashritha-a": "center 50%",
  "balakumaran-s": "center 38%",
  "darshana-n": "center 8%",
  "diya-bharath": "center 72%",
  "gopika-ganesan": "center 46%",
  harshini: "center 18%",
  "mantha-sai-manaswini": "center 38%",
  "naren-karthik-kandasamy": "center 42%",
  "ramanan-m": "38% 38%",
  "rhea-sankar": "center 38%",
  "rethanya-p": "68% 32%",
  "s-r-aadhithya": "center 25%",
  "sadhana-m": "center 2%",
  "shree-m": "center 38%",
  "srivathsan-g": "center 38%",
  "subhiksha-g": "center 16%",
  "tejaswin-bhola": "center 42%",
  "adhiti-sudhakar": "center 38%",
  "yadushree-v": "center 6%",
};

function Portrait({ member }: { member: ChapterMember }) {
  return (
    <article data-member-id={member.id} data-level={member.level}>
      <div className="loom-frame">
        {showPhotographs && member.image.kind === "photo" ? (
          <Image
            src={member.image.src}
            alt={member.image.alt}
            fill
            sizes="(max-width: 699px) 45vw, 25vw"
            style={{
              objectFit: "cover",
              objectPosition: portraitPositions[member.id] ?? "center 30%",
            }}
          />
        ) : (
          <>
            <svg viewBox="0 0 200 240" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 240 Q4 194 53 179 Q82 169 77 142 Q58 122 58 83 C58 21 142 21 142 83 Q142 122 123 142 Q118 169 147 179 Q196 194 200 240Z"
              />
            </svg>
            <span aria-hidden="true">
              {member.name
                .split(" ")
                .slice(0, 2)
                .map((word) => word[0])
                .join("")}
            </span>
          </>
        )}
      </div>
      <h3>{member.name}</h3>
      <p>{member.designation}</p>
      <small>{member.yearOfStudy}</small>
    </article>
  );
}

export default function CouncilSection({ group }: { group: ChapterVertical }) {
  const members = [...group.members].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const officers = group.id.startsWith("office-bearers-");
  const leads = officers ? [] : members.filter((m) => m.level !== "member");
  const peers = officers
    ? members
    : members.filter((m) => m.level === "member");
  return (
    <div
      className="loom-gallery"
      data-offices={officers}
      data-pair={members.length === 2}
    >
      {leads.length > 0 && (
        <div className="loom-leads">
          {leads.map((m) => (
            <Portrait member={m} key={m.id} />
          ))}
        </div>
      )}
      {peers.length > 0 && (
        <div className="loom-peers">
          {peers.map((m) => (
            <Portrait member={m} key={m.id} />
          ))}
        </div>
      )}
    </div>
  );
}
