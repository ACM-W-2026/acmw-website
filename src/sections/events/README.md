# Events & Experiences — how to add an event

Everything on `/events` and every `/events/<slug>` page comes from **one list** in
[`data.ts`](./data.ts). You never edit components to add an event.

## Add an event in 3 steps

1. Open `src/sections/events/data.ts`.
2. Copy the template below into the list (anywhere; order doesn't matter, the site sorts by date).
3. Fill it in, save, and check `http://localhost:3000/events`. Then commit and open a PR as usual.

```ts
  {
    slug: "yugo-2027",                    // the URL: /events/yugo-2027 (lowercase-with-hyphens)
    title: "YŪGO’27",
    edition: "2027 Edition",              // small line under the title
    kind: "flagship",                     // "flagship" | "contest" | "celebration" | "workshop"
    format: "24-hour hackathon",
    date: "2027-02-14",                   // "YYYY-MM-DD" (or "YYYY-MM" if the day isn't fixed yet)
    // endDate: "2027-02-15",             // only for multi-day events
    time: "9 AM onwards",                 // optional
    venue: "CSE Seminar Hall",            // optional
    summary: "One or two sentences shown on the cards.",
    body: [                               // optional: the full story, one string per paragraph
      "First paragraph.",
      "Second paragraph.",
    ],
    highlights: ["Short point", "Another point"],   // optional
    registration: {                       // optional: leave out if there's no sign-up
      formUrl: "https://docs.google.com/forms/d/e/…/viewform",
      closes: "2027-02-10",               // optional: Register button switches off after this day
      // embed: false,                    // optional: hide the inline form, keep only the button
    },
  },
```

**You don't set "upcoming" or "past".** The site works it out from `date` (and `endDate`):
an event is *upcoming* until its last day has passed, then it moves to *past* by itself.
Events without a date (`date: null` with a `schedule: "Held periodically"`) show as *ongoing*.

> Status is calculated when the site is built, so it flips on the next deploy after the event.

## Registrations (Google Forms)

Google Forms handles every submission; the website stores nothing (handbook p. 13).

1. Create the form from the **official ACM-W Google account** (handbook p. 13).
2. In Google Forms, click **Send → link icon**. Copy the **long** link
   (`https://docs.google.com/forms/d/e/…/viewform`). Untick "Shorten URL".
3. Paste it as `registration.formUrl`.

What visitors get automatically:

- a pink **Register** button on the event's card and page,
- the **form embedded** right on the event page (long link only; short `forms.gle` links work
  for the button but can't be embedded),
- an **Add to calendar** (.ics) download when the event has an exact day,
- after `closes`, the button turns into "Registrations closed".

## Photos and reports

- Photos: put them in `public/assets/events/<slug>/`, as `.webp` around 1200px wide, and add
  them to `gallery`. **Only use photos the people in them agreed to.**
  The team's asset gate (`npm run test:gated`) only allows approved files, so each new photo
  also needs its path and SHA-256 added to `APPROVED_PUBLIC_ASSETS` in
  `tests/website/unit/gatedAssetBuildArtifact.test.ts`. Get the hash with
  `Get-FileHash <file> -Algorithm SHA256` (PowerShell) and lowercase it.
- Reports: put the PDF in `public/assets/` and add `report: { title, href, meta: "PDF · 231 KB" }`.

## If the build stops with an `[events]` error

It means something in `data.ts` needs fixing, and the message says what, e.g.

```
[events] "yugo-2027": date must look like "2026-01-12" … got "14/02/2027".
```

Common ones: date in the wrong format, two events with the same `slug`, a registration
link that isn't a Google Form.

## Later: Sanity

When the team moves to Sanity (handbook phase 3), only the bodies of the functions in
`lib.ts` change to read from the CMS. Components stay as they are.
