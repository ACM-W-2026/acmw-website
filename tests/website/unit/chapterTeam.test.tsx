import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import TeamPage from "@/components/chapter/TeamPage";
import {
  CHAPTER_TENURES,
  DEFAULT_CHAPTER_TENURE_ID,
} from "@/data/chapterTeam";

const expectedRoster = [
  ["Office Bearers – Seniors", [
    ["Akshaya Lakshmi S", "Chairperson", "IT – IV"],
    ["Ananya Raman", "Secretary", "CSE – IV"],
    ["Gopika Ganesan", "Treasurer", "M.Tech CSE – IV"],
    ["Rethanya P", "Operations Head", "CSE – IV"],
    ["Nilaa", "Webmaster", "IT – IV"],
  ]],
  ["Office Bearers – Juniors", [
    ["Darshana N", "Vice Chairperson", "CHEM – III"],
    ["Isha Venkataraman", "Joint Secretary", "M.Tech CSE – III"],
  ]],
  ["Design Team", [
    ["Shrika", "Design Head", "CSE – IV"],
    ["Saranya", "Design Member", "CSE – III"],
    ["Harshini", "Design Member", "CSE – III"],
    ["Abdiel A", "Design Member", "CSE – III"],
    ["Bhavani", "Design Member", "CSE – II"],
  ]],
  ["Technical Team", [
    ["Aakash B", "Technical Head", "CSE – III"],
    ["Aarthi A", "Technical Member", "M.Tech CSE – III"],
    ["Raghunandan Shaji", "Technical Member", "CSE – III"],
    ["Naren Karthik Kandasamy", "Technical Member", "M.Tech CSE – III"],
    ["Tejaswin Bhola", "Technical Member", "IT – III"],
    ["Nethra Balaji", "Technical Member", "CSE – II"],
  ]],
  ["Event Management Team", [
    ["Hemnath D", "Event Management Head", "M.Tech CSE – III"],
    ["Shree M", "Event Management Member", "IT – III"],
    ["Akkshaya Kumar R V", "Event Management Member", "IT – III"],
    ["S.R. Aadhithya", "Event Management Member", "M.Tech CSE – III"],
    ["Anagha P", "Event Management Member", "CSE – II"],
    ["Mantha Sai Manaswini", "Event Management Member", "CSE – II"],
    ["Kaviya E", "Event Management Member", "CSE – II"],
  ]],
  ["CS Pathsala", [
    ["Yadushree V", "CS Pathsala Head", "CSE – IV"],
    ["Ramanan M", "CS Pathsala Member", "CSE – IV"],
    ["Balakumaran S", "CS Pathsala Member", "M.Tech CSE – III"],
    ["Sadhana M", "CS Pathsala Member", "CSE – III"],
    ["Preethi Sree M", "CS Pathsala Member", "M.Tech CSE – II"],
  ]],
  ["Editorial Team", [
    ["Vijaya Raghavan K S", "Editorial Head", "M.Tech CSE – III"],
    ["Hrithika S", "Editorial Member", "IT – IV"],
    ["Subhiksha G", "Editorial Member", "CSE – III"],
    ["Poojashree V", "Editorial Member", "M.Tech CSE – III"],
    ["Ashritha A", "Editorial Member", "CSE – II"],
  ]],
  ["Public Relations (PR)", [
    ["Rhea Sankar", "PR Co-Head", "CSE – III"],
    ["Madhav Subash Kesavan", "PR Co-Head", "CSE – III"],
    ["Srivathsan G", "PR Member", "IT – III"],
    ["Diya Bharath", "PR Member", "CSE – III"],
    ["Ashwinkumar Dhanasekaran", "PR Member", "CSE – II"],
    ["Adhiti Sudhakar", "PR Member", "IT – II"],
  ]],
] as const;

describe("Our Chapter Team page", () => {
  it("keeps the approved roster exact and in its supplied vertical and member order", () => {
    expect(DEFAULT_CHAPTER_TENURE_ID).toBe("2026-2027");
    expect(CHAPTER_TENURES).toHaveLength(1);

    const tenure = CHAPTER_TENURES[0];
    expect(tenure.label).toBe("2026–2027");
    expect(tenure.status).toBe("current");
    expect(tenure.publicationStatus).toBe("approved");
    expect(tenure.verticals.map(({ name }) => name)).toEqual(
      expectedRoster.map(([name]) => name),
    );

    const actualRoster = tenure.verticals.map((vertical) => [
      vertical.name,
      vertical.members.map(({ name, designation, yearOfStudy }) => [
        name,
        designation,
        yearOfStudy,
      ]),
    ]);
    expect(actualRoster).toEqual(expectedRoster);
    expect(tenure.verticals.flatMap(({ members }) => members)).toHaveLength(41);
    const members = tenure.verticals.flatMap(({ members }) => members);
    const photos = members.filter(({ image }) => image.kind === "photo");
    expect(photos).toHaveLength(41);
    expect(members.filter(({ image }) => image.kind === "placeholder").map(({ id }) => id)).toEqual([]);
    for (const { image } of photos) {
      if (image.kind === "photo") {
        expect(image.src).toMatch(/^\/images\/team\/team_photos_ready\/[^/]+$/);
      }
    }
  });

  it("renders the shell, faculty card, ordered vertical deals, all members and Gazette", () => {
    const html = renderToStaticMarkup(<TeamPage />);

    expect(html).toContain("Team &amp; Leadership");
    expect((html.match(/data-testid="faculty-coordinator-card"/g) ?? [])).toHaveLength(1);
    expect(html.indexOf('id="faculty-coordinator-heading"')).toBeLessThan(
      html.indexOf('id="student-team-heading"'),
    );
    expect(html).toContain('id="chapter-tenure"');
    expect(html).toContain("2026–2027 tenure");
    expect((html.match(/data-testid="team-vertical"/g) ?? [])).toHaveLength(8);
    const verticals = CHAPTER_TENURES[0].verticals;
    const renderedVerticals = [...html.matchAll(/data-vertical-id="([^"]+)" data-card-count="(\d+)"/g)];
    expect(renderedVerticals.map(([, id]) => id)).toEqual(verticals.map(({ id }) => id));
    expect(renderedVerticals.map(([, , count]) => Number(count))).toEqual(verticals.map(({ members }) => members.length));
    expect((html.match(/data-testid="card-deal-sequence"/g) ?? [])).toHaveLength(8);
    const memberIds = verticals.flatMap(({ members }) => members.map(({ id }) => id));
    expect((html.match(/data-testid="deal-card-/g) ?? [])).toHaveLength(41);
    for (const id of memberIds) expect(html).toContain(`data-member-id="${id}"`);
    expect(html).not.toContain("Photograph not yet available for Shrika");
    expect(html).not.toContain("Photograph not yet available for Kaviya E");
    expect(html).toContain('src="/images/team/team_photos_ready/shrika.jpg"');
    expect(html).toContain('src="/images/team/team_photos_ready/kaviya-e.jpg"');
    expect(html).toContain('href="#chapter-gazette"');
    expect(html).toContain('id="chapter-gazette"');
    expect(html).not.toContain("CSP");
    expect(html).not.toContain(">Head</span>");
    expect(html).not.toContain("members</span>");
    expect(html).toContain("Dr. P. Mirunalini");
    expect(html).toContain("Monogram for Dr. P. Mirunalini");
    expect((html.match(/data-testid="newsletter-card-NEWS-/g) ?? [])).toHaveLength(5);
    expect(html).not.toContain("Find your constellation");
    expect(html).not.toContain("SSN ACM-W Team.pdf");
    expect(html).not.toContain("Ankitha Reddy");
    expect(html).not.toContain("Oviasree Sampath");
  });

  it("marks heads and co-heads separately from members", () => {
    const members = CHAPTER_TENURES[0].verticals.flatMap(({ members }) => members);
    expect(members.filter(({ level }) => level === "head").map(({ name }) => name)).toEqual([
      "Akshaya Lakshmi S",
      "Rethanya P",
      "Shrika",
      "Aakash B",
      "Hemnath D",
      "Yadushree V",
      "Vijaya Raghavan K S",
    ]);
    expect(members.filter(({ level }) => level === "co-head").map(({ name }) => name)).toEqual([
      "Darshana N",
      "Rhea Sankar",
      "Madhav Subash Kesavan",
    ]);
  });
});
