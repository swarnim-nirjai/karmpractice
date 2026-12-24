export const EMAIL = "meenakshi@karmpractice.com";
export const MAILTO = `mailto:${EMAIL}`;
export const LINKEDIN = "https://www.linkedin.com/in/meenakshi-b10";
export const TAGLINE = "Research Impact Journey Diagnostics";
export const TAGLINE_CLOSE = "Because creating knowledge is only part of the journey.";

/** The copyright and trade mark line in every footer, and on the terms of use. */
export const COPYRIGHT = "© 2026 Meenakshi Bharti. All rights reserved.";
export const TRADE_MARK = "KARM™ and KARM Practice™ are trade marks of Meenakshi Bharti.";

/**
 * Where the conversation buttons go. Once a booking tool (a calendar link) is chosen, put its
 * address here and every one of them opens it; until then they lead to the Chat page.
 */
export const BOOKING_URL = "";
export const BOOK_HREF = BOOKING_URL || "/chat";

/** "Send Me a Message": an email to Meenakshi, its subject naming where the visitor came from. */
export const messageHref = (subject = "A conversation about my research journey") =>
  `${MAILTO}?subject=${encodeURIComponent(subject)}`;
