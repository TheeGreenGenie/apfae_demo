/**
 * Official Afro Plus accounts, taken from the live sites on 2026-12-12 and checked by request.
 * Current-site issues found: the .com desktop footer links to Wix's own accounts; the .com mobile
 * TikTok link is missing "@" and lands on TikTok's 404 page; the LinkedIn link
 * (il.linkedin.com/theafroplus) does not resolve.
 */
export interface Social {
  label: string;
  url: string;
  handle: string;
  verified: boolean;
}

export const socials: Social[] = [
  { label: "Instagram", url: "https://www.instagram.com/theafroplus", handle: "@theafroplus", verified: true },
  { label: "TikTok", url: "https://www.tiktok.com/@theafroplus", handle: "@theafroplus", verified: true },
  { label: "X", url: "https://x.com/theafroplus", handle: "@theafroplus", verified: true },
  // LinkedIn: listed on the .com but the URL is broken; hidden until the team confirms the right page.
  { label: "LinkedIn", url: "", handle: "", verified: false },
];

export const contact = {
  email: "info@theafroplus.com",
  mailingList: "https://laylo.com/theafroplus",
};

export const publishedSocials = socials.filter((s) => s.verified && s.url);
