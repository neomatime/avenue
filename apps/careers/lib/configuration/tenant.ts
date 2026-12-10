/**
 * Mock tenant configuration. A real build resolves this from the verified request
 * domain (CAR-TEN-001); no domain resolution happens in this frontend-only phase.
 */
export const tenant = {
  slug: "himark",
  name: "HIMARK",
  productName: "AVENUE Careers",
  /** Trimmed copies of the supplied artwork in public/brand, made by `pnpm assets`. */
  logo: {
    navy: { src: "/brand/derived/avenue-wordmark-navy.png", width: 640, height: 100 },
    white: { src: "/brand/derived/avenue-wordmark-white.png", width: 640, height: 90 },
  },
  organisationLogo: "/brand/himark-wordmark-white.png",
  monogram: "/brand/derived/avenue-monogram.png",
  favicon: "/brand/icon.png",
  appleIcon: "/brand/apple-icon.png",
  colours: { primary: "#0f2849", secondary: "#0038c5" },
  /** Visual match to the references; no font file was supplied. */
  typography: "Figtree",
  hero: {
    image: "/images/hero-landing.webp",
    title: "Your next chapter starts here.",
    text: "Discover meaningful opportunities with HIMARK — where your talent creates real impact, and your career can go further.",
  },
  content: {
    lifeValues: [
      { icon: "growth", title: "Growth", text: "Build a fulfilling, long-term career with more opportunities to take on and level up." },
      { icon: "purpose", title: "Purpose", text: "Do work that matters — creating value for our business, people, and communities." },
      { icon: "learning", title: "Learning", text: "Keep growing through continuous learning programmes and real-world experiences." },
      { icon: "work", title: "Meaningful Work", text: "Tackle interesting challenges in a fast-paced, supportive team environment at HIMARK." },
    ],
    spotlight: {
      quote: "At HIMARK, I’ve been given the trust, support, and opportunities to take on bigger challenges and grow beyond what I thought was possible.",
      name: "Lerato M.",
      role: "Business Analyst",
      tenure: "3 years at HIMARK",
    },
  },
  navigation: [
    { label: "Life at HIMARK", href: "/life-at-company" },
    { label: "Career Development", href: "/career-development" },
    { label: "Help Centre", href: "/help" },
  ],
  footer: {
    legal: "© 2026 HIMARK. All rights reserved.",
    links: [
      { label: "Privacy Policy", href: "/help/privacy-notice" },
      { label: "Terms of Use", href: "/help/terms-of-use" },
      { label: "Cookie Settings", href: "/help/cookies" },
    ],
  },
  support: { email: "careers@himark.co.za", hours: "Mon – Fri, 08:00 – 17:00 (SAST)" },
} as const;
