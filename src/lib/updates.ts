/** What changed on the site, newest first: the entries of /rss.xml. In English, with facts from docs/DECISIONS.md and docs/ROADMAP.md. */
export interface Update {
  /** Names the entry for feed readers. Never change or reuse one. */
  id: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  text: string;
  /** A page of the site ("/getting-paid") or a full address. */
  link?: string;
}

export const UPDATES: Update[] = [
  {
    id: "version-2-newest-figures",
    date: "2026-12-26",
    title: "Version 2: newer figures for pay, prices, rents and homes",
    text: "“Now” means the newest four quarters in a row, compared with the 2019 average. Each figure says how far it reaches.",
    link: "/getting-paid",
  },
  {
    id: "version-2-sources-languages",
    date: "2026-12-25",
    title: "Version 2: official open data, a new look and five languages",
    text: "Figures now come from statistics offices, central banks, public registers and open data. Pages can be read in English, German, Spanish, French and Italian.",
    link: "/",
  },
];
