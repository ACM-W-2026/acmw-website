/** The timeline's chapter emblem, rendered as a static vector. */
export function ChapterEmblem() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M-31-4 0-35 31-4" fill="none" stroke="#77b9d6" strokeWidth="2.1" />
      <path d="M-31 4-11 24-4 16 4 24 31 4M-10 7-2 17M10 7 2 17" fill="none" stroke="#e58daa" strokeWidth="2.1" />
      <path d="M-8 28 0 37 8 28Z" fill="#77b9d6" stroke="none" />
      <text textAnchor="middle" y="-1" fill="#f6ead8" fontFamily="system-ui,sans-serif" fontSize="8.5" fontWeight="700">SSN ACM-W</text>
    </g>
  );
}
