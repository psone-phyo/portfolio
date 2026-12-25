/*
  Fixed facts about me. Unlike the rest of the content these are NOT edited in
  the dashboard: they are the same on every page and practically never change.
*/
export const CONTACT = {
  email: "contact@pyaesone-phyo.com",
  linkedin: "https://www.linkedin.com/in/pyae-sone-phyo-0081b0322/",
  github: "https://github.com/psone-phyo",
} as const;

/*
  The live clock in the hero. It only shows while the location in the dashboard
  mentions this city, so moving somewhere else can never leave a wrong time up.
*/
export const CLOCK = { city: "Singapore", timeZone: "Asia/Singapore" } as const;

/*
  What the hero board flips to. It is three rows of four letters (like the name
  Pyae Sone Phyo), so every message is three words of up to four letters.
*/
export const BOARD = {
  nickname: "Call me Ted",
  resume: "Open my CV",
  email: "Come say hi",
  linkedin: "Open to work",
  github: "Read my code",
} as const;
