import { ChapterEmblem } from "./ChapterEmblem";
import type { MosaicRegion } from "./mosaicRegions";

function EventArtwork({ prefix }: { prefix: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${prefix}mosaic-wave`} gradientUnits="userSpaceOnUse" x1="46" y1="96" x2="519" y2="234">
          <stop stopColor="#e08cad" stopOpacity=".08" />
          <stop offset=".28" stopColor="#e08cad" />
          <stop offset=".53" stopColor="#f1d1a6" />
          <stop offset=".77" stopColor="#8eb8d4" />
          <stop offset="1" stopColor="#5d9ace" stopOpacity=".16" />
        </linearGradient>
      </defs>
      <g fill="none" strokeWidth=".85">
        {Array.from({ length: 34 }, (_, i) => (
          <path key={i} d={`M-44 ${151 + i * 4}
            C83 ${223 + i * 2.5} 117 ${49 + i * 3} 220 ${98 + i * 3.35}
            S322 ${237 - i * 1.75} 390 ${174 - i * 1.1}
            S493 ${82 + i * 1.7} 565 ${157 + i * 2.15}`}
            stroke={`url(#${prefix}mosaic-wave)`} opacity={i % 6 === 0 ? .95 : .64} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M6 ${211 + i * 5} Q137 ${89 + i * 3} 275 ${187 + i * 4} T535 ${152 + i * 3}`}
            stroke={i % 2 ? "#df84a4" : "#71a5cb"} opacity=".25" />
        ))}
      </g>
      <g fill="#f5ddc6">
        <circle cx="128" cy="153" r="2" /><circle cx="246" cy="145" r="1.7" opacity=".7" />
        <circle cx="336" cy="210" r="1.9" opacity=".7" /><circle cx="448" cy="133" r="1.4" opacity=".5" />
      </g>
    </>
  );
}

function ProjectArtwork({ prefix }: { prefix: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${prefix}mosaic-screen`} x2="0" y2="1">
          <stop stopColor="#284755" /><stop offset="1" stopColor="#111e29" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#85acc4" strokeWidth=".9">
        <path opacity=".26" d="M569 140 757 32M615 143 848 25M879 156 1127 65M922 175l245-88M953 194l245-82M1005 207l213-75M1055 223l175-69M613 104l244 102m-173-151 260 109M778 24l309 119m-193-114 302 116" />
        <path opacity=".4" d="M575 145h44l24-21h40m-61 49h76l20-20h31m210-31h87l30-31h112m-129 108h43l24-22h51m-214 50h43l27-20h70" />
        <path opacity=".35" d="M680 215h102l35-17h90l17-10h62M641 227h136l56-13h109M717 245h35l27-9h126" />
      </g>
      <g data-art-start=".755" transform="translate(686 75) rotate(-7 116 65)">
        <path d="M2 4h221l10 9v96l-10 11H2Z" fill="#101922" stroke="#729bad" strokeOpacity=".75" />
        <path d="M10 13h205v94H10Z" fill={`url(#${prefix}mosaic-screen)`} stroke="#79a8c4" strokeOpacity=".58" />
        <path d="M22 31h181M116 33v64M29 93V42m0 51h74m30-1h63" fill="none" stroke="#abc8cc" opacity=".34" />
        <path d="M33 80l15-10 14 5 16-17 14 5 12-14" fill="none" stroke="#92c8d9" strokeWidth="1.4" />
        <path d="M131 74h15l7-15h16l8 17h15m-58-28h50m-50 35h42" fill="none" stroke="#dfa8b8" strokeWidth="1.1" />
        <path d="M102 121v13l-43 9h99l-39-10v-12" fill="#1c303c" stroke="#60889b" />
        <circle cx="224" cy="101" r="1.5" fill="#ecc29e" />
      </g>
      <g data-art-start=".777" transform="translate(938 89) rotate(7 91 52)" opacity=".79">
        <path d="M0 0h183v104H0Z" fill="#0e1a21" stroke="#6e98a9" />
        <path d="M7 8h169v86H7Z" fill={`url(#${prefix}mosaic-screen)`} stroke="#577b8b" />
        <g transform="translate(19 22)" fill="none" stroke="#9cb7bf" strokeWidth=".9">
          <path d="M0 7h55m-55 9h36m-36 9h54m-54 9h39m-39 9h49m-49 9h33" opacity=".45" />
          <path d="M67 33h13l9-18 11 29 10-22 12 11h22" stroke="#9bcacc" />
          <circle cx="100" cy="44" r="3" stroke="#e8b4bb" /><path d="M67 57h77M67 7h77" opacity=".38" />
        </g>
        <path d="M81 104v12l-33 8h86l-39-8v-12" fill="#172c37" stroke="#60889b" />
      </g>
    </>
  );
}

function EditorialArtwork() {
  const covers = [
    { issue: "2025-12", transform: "translate(976 343) rotate(-17)", opacity: .63 },
    { issue: "2026-02", transform: "translate(1124 362) rotate(14)", opacity: .77 },
    { issue: "2026-03", transform: "translate(1048 346) rotate(-5)", opacity: .94 },
  ];
  return (
    <>
      <g fill="none" stroke="#e3a1af" strokeWidth="1">
        <ellipse cx="1072" cy="430" rx="185" ry="89" transform="rotate(-15 1072 430)" opacity=".36" />
        <ellipse cx="1072" cy="430" rx="207" ry="69" transform="rotate(12 1072 430)" opacity=".34" />
        <ellipse cx="1072" cy="430" rx="201" ry="128" transform="rotate(-16 1072 430)" opacity=".21" strokeDasharray="1 7" />
        <path d="M781 531c132 30 241 20 408-28M799 546c133 29 252 16 393-24" opacity=".19" />
      </g>
      {covers.map(({ issue, transform, opacity }, index) => (
        <g key={issue} transform={transform} opacity={opacity} data-art-start={.789 + .012 * index}>
          <rect x="6" y="8" width="107" height="146" fill="#100e15" opacity=".72" />
          <rect x="1" y="2" width="105" height="145" fill="#d0bbb0" />
          <image href={`/assets/editorial/gazette/${issue}/page-01.webp`} width="105" height="144" preserveAspectRatio="xMidYMid slice" />
          <rect width="105" height="144" fill="none" stroke="#f4d5b9" strokeOpacity=".48" />
        </g>
      ))}
      <path d="M909 432c75 51 200 63 290 16" fill="none" stroke="#db9eac" opacity=".66" strokeWidth="1" />
      <circle cx="991" cy="466" r="2.3" fill="#dec1ac" />
    </>
  );
}

function AboutArtwork() {
  return (
    <>
      <g fill="none" strokeWidth=".85">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M350 ${360 + i * 3}
            C459 ${208 + i * 6} 481 ${220 - i * 1.6} 609 ${272 + i * 2}
            S733 ${388 - i * 6} 827 ${264 + i * 4}`}
            stroke={["#72a9c2", "#ca8d9f", "#dbc1a0"][i % 3]} opacity={i % 3 === 0 ? .42 : .31} />
        ))}
      </g>
      <circle cx="609" cy="282" r="63" fill="#1b232b" fillOpacity=".91" stroke="#beaa9b" strokeOpacity=".56" />
      <circle cx="609" cy="282" r="55" fill="none" stroke="#b8a5a1" strokeOpacity=".34" strokeDasharray="1 3" />
      <path d="M609 210v12m0 120v12m-72-72h12m120 0h12" stroke="#d3bfaa" strokeOpacity=".6" />
      <g transform="translate(609 281) scale(1.13)"><ChapterEmblem /></g>
    </>
  );
}

const figure = "M-44 42c0-21 13-31 27-36l5-8c-8-5-12-14-12-26 0-17 10-30 24-30s24 13 24 30c0 12-4 21-12 26l5 8c14 5 27 15 27 36";

function TeamArtwork() {
  return (
    <g fill="none">
      <path d="M66 445Q231 318 468 439M66 459Q231 331 476 451M107 464Q273 392 460 468" stroke="#b69ead" opacity=".24" />
      <g data-art-start=".795" transform="translate(158 410) scale(.76)" fill="#514153" fillOpacity=".87" stroke="#bc96b0" strokeOpacity=".58">
        <path d={figure} />
      </g>
      <g data-art-start=".805" transform="translate(301 410) scale(.88)" fill="#314654" stroke="#8fb0bf" strokeOpacity=".64">
        <path d={figure} />
      </g>
      <g data-art-start=".818" transform="translate(224 421) scale(1.02)" fill="#505061" stroke="#d1abb7" strokeOpacity=".79">
        <path d={figure} />
      </g>
      <g data-art-start=".827" transform="translate(361 428) scale(.66)" fill="#56444f" stroke="#c493a9" strokeOpacity=".6">
        <path d={figure} />
      </g>
      <path d="M113 452c69 32 112-26 167-6s86 25 155-11" stroke="#d39eae" strokeOpacity=".64" />
    </g>
  );
}

function PathshalaArtwork() {
  const nodes = [[479, 522], [521, 480], [573, 504], [627, 479], [713, 492], [756, 535], [494, 552], [501, 581], [700, 585], [766, 563]];
  return (
    <>
      <g fill="none" stroke="#79aaa6" strokeWidth=".9" opacity=".57">
        <path d="M449 564c48-15 70-42 124-60s110 31 140-12m-140 12c19-22 35-8 54-25m-54 25c-23-10-27-21-52-24m52 24c49 31 104 7 146 24s23 31 61 34m-207-58c-31 40-28 49-72 77m91-54c54 26 43 53 108 58" />
        <path d="M479 522c49 8 66-19 94-18m-79 48c9-20 14-47 27-72m192 12c9 26 35 10 43 43m10 28c-22-2-37 20-66 22" />
        <path d="M437 578c51-29 63-52 112-55m138 33c19 26 44 29 101 8M467 520c43-24 84-23 113-7" opacity=".49" />
      </g>
      {nodes.map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" fill="#93b5ae" opacity=".72" data-art-start={.83 + (y % 7) * .003} />)}
    </>
  );
}

export function RegionArtwork({ id, prefix }: { id: MosaicRegion["id"]; prefix: string }) {
  switch (id) {
    case "events": return <EventArtwork prefix={prefix} />;
    case "projects": return <ProjectArtwork prefix={prefix} />;
    case "editorial": return <EditorialArtwork />;
    case "about": return <AboutArtwork />;
    case "team": return <TeamArtwork />;
    case "cspathshala": return <PathshalaArtwork />;
  }
}
