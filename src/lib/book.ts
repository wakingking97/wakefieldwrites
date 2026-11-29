// Single source of truth for Kindle pricing shown on the site. Update here
// if the price changes in KDP. Never fetched at runtime.
export const KINDLE_URL = "https://www.amazon.com/dp/B0H1G4SSJP";
export const KINDLE_PRICE = "$2.99";
export const KINDLE_UNLIMITED_NOTE = "Free with Kindle Unlimited";
export const BOOK_PAGES = 307;

// Margaret Manos's editor review, shown on the homepage.
export const EDITOR_QUOTE =
  "Brilliantly simple, clear-headed, and well-constructed. You have tied together so many threads I simply hadn't tied. In the end, your book gives me hope for this country.";
export const EDITOR_ATTRIBUTION =
  "Margaret Manos, editor of Pulling the Thread (via Reedsy) · 25+ years, 90+ books";

// Print prices on Amazon (checked in KDP 2026-11-29). Shown under the
// "Amazon (print)" button on /book and in the chat assistant's knowledge pack,
// so a KDP reprice is a one-line change here.
export const PAPERBACK_URL = "https://www.amazon.com/dp/B0HFVRZQD6";
export const PAPERBACK_PRICE = "$12.99";
export const HARDCOVER_URL = "https://www.amazon.com/dp/B0HFVXC1JC";
export const HARDCOVER_PRICE = "$23.89";
// Asking readers for an Amazon review (/book and /thank-you). The site no
// longer collects reviews itself (PROJECT_BIBLE 5ao). Keep the wording
// neutral: an honest review from anyone who has read it, nothing offered in
// return, no star counts. AMAZON_REVIEW_URL goes through Amazon sign-in and
// then opens the write-a-review form for the Kindle edition (checked
// 2026-11-29); fallback if Amazon ever breaks it: KINDLE_URL.
export const AMAZON_REVIEW_URL =
  "https://www.amazon.com/review/create-review?asin=B0H1G4SSJP";
export const REVIEW_ASK_LINE =
  "If you've read the book, an honest review on Amazon helps other readers find it.";
export const THANK_YOU_REVIEW_LINE =
  "When you've had a chance to read it, an honest review on Amazon helps other readers find the book.";
export const BARNES_NOBLE_URL =
  "https://www.barnesandnoble.com/w/pulling-the-thread-kyler-wakefield/1150213186?ean=9798256364335";
export const PUBLISHED_DATE = "June 4, 2026";

// Signed copies sold direct through the PayPal widget on /book. The listed
// prices already include shipping (Kyler, 2026-11-01). salePrice is shown
// only during the holiday sale (dates and copy in src/lib/sale.ts).
export const SIGNED_COPY_SHIPPING_NOTE = "Prices include shipping.";
// Shown above the PayPal widget on /book and quoted in the chat knowledge pack.
export const SIGNED_COPY_DIRECT_LINE =
  "Every signed copy is signed by me and ships directly from me. You can't get a signed copy on Amazon.";
export const SIGNED_COPY_OPTIONS = [
  { name: "Paperback", price: "$25", salePrice: "$20" },
  { name: "Hardcover Case Laminate", price: "$35", salePrice: "$28" },
  { name: "Hardcover w/Paper Sleeve", price: "$40", salePrice: "$32" },
];

// Plain-text copy of the /book description, for the site chat assistant's
// knowledge pack. Keep in sync with src/app/book/page.tsx.
export const BOOK_DESCRIPTION = [
  "Pulling the Thread is written for anyone willing to listen — a professor and a ranch hand should both be able to pick it up and be unable to put it down, not because it talks down to one or over the head of the other, but because truth and emotional honesty hit every human being the same way when they're delivered clearly enough.",
  "The book documents an architecture of power that has operated across every empire, every ruling class, and every system of organized power in recorded history — through five tools: Education, Finance, Religion, Media, and Law. Every claim is sourced. Every pattern is documented. The book builds the picture; it does not tell you what to see in it.",
  "The final chapter before the conclusion returns those same five tools to the reader, pointed in a different direction: your attention, your money, your identity, your voice, and your community.",
  "— Kyler Wakefield, from a hotel front desk in Santa Rosa, New Mexico, where much of this book was written.",
];
