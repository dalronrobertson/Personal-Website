import "./globals.css";
export const metadata = {
  title: {
    default: "Dalron J. Robertson · Research, pharmacy and writing",
    template: "%s | Dalron J. Robertson",
  },
  description:
    "Dalron J. Robertson is a scientist, author, pharmacy intern, and founder of NaS in Chicago.",
  authors: [
    { name: "Dalron J. Robertson", url: "https://dalronjrobertson.com" },
  ],
  keywords: [
    "Dalron J. Robertson",
    "Dalron Robertson",
    "NaS",
    "founder",
    "writer",
    "biomedical research",
    "computational biology",
    "clinical pharmacy",
    "drug discovery",
    "precision medicine",
    "translational science",
    "bioinformatics",
    "oncology",
    "infectious disease",
  ],
  metadataBase: new URL("https://dalronjrobertson.com"),

  /* ---------- Icons ---------- */
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
    other: [{ rel: "mask-icon", url: "/favicon.svg", color: "#000000" }],
  },

  /* ---------- Open Graph / social preview ---------- */
  openGraph: {
    title: "Dalron J. Robertson, M.S.",
    description:
      "Dalron J. Robertson’s research, books, pharmacy experience, and photographs.",
    url: "https://dalronjrobertson.com",
    siteName: "Dalron J. Robertson",
    locale: "en_US",
    type: "profile",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Dalron J. Robertson site preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dalron J. Robertson, M.S.",
    description:
      "Dalron J. Robertson’s research, books, pharmacy experience, and photographs.",
    images: ["/opengraph-image"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Dalron J. Robertson",
    url: "https://dalronjrobertson.com",
    sameAs: [
      "https://github.com/AGuyNamedDJ",
      "https://www.linkedin.com/in/dalronjrobertson/",
      "https://www.instagram.com/aguynameddj/",
      "https://dalronrobertson.substack.com",
      "https://beliapp.co/profile/dalronrobertson",
      "https://www.youtube.com/@AGNDJ",
    ],
    jobTitle: ["Biomedical Researcher", "Pharmacy Intern", "Founder"],
    worksFor: [
      { "@type": "Organization", name: "UChicago Medicine" },
      { "@type": "Organization", name: "NaS" },
    ],
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Jackson State University" },
      { "@type": "CollegeOrUniversity", name: "Mississippi College" },
    ],
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "Chicago State University",
    },
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script src="/folio/reading.js" />
        <link rel="stylesheet" href="/folio/editorial.css" />
        <link rel="stylesheet" href="/folio/excerpt.css" />
        <link rel="stylesheet" href="/folio/work.css" />
        <link rel="preload" href="/folio/inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(personSchema)}} />
      </head>
      <body>
        <a href="#site-content" className="skip">Skip to content</a>
        <header className="mast" suppressHydrationWarning dangerouslySetInnerHTML={{__html:"<a class=\"initials\" href=\"/\" aria-label=\"Dalron J. Robertson, home\">D<i>J</i>R</a><nav aria-label=\"Main\"><a href=\"/work\">Work</a><a href=\"/writing\">Writing</a><a href=\"/about\">About</a><a href=\"/life\">Photos</a></nav><button type=\"button\" class=\"palette\" data-theme-switch=\"\" aria-label=\"Switch between light and dark mode\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path class=\"moon\" d=\"M20.3 14.8A9 9 0 0 1 9.2 3.7a8.8 8.8 0 1 0 11.1 11.1Z\"></path><g class=\"sun\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"></circle><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5\"></path></g></svg></button>"}}/>
        {children}
        <footer id="contact" suppressHydrationWarning dangerouslySetInnerHTML={{__html:"<div class=\"line\"><h2>Get in touch</h2><a class=\"mail\" href=\"mailto:dalronj.robertson@gmail.com\">dalronj.robertson@gmail.com</a></div><div class=\"line footlinks\"><nav aria-label=\"Elsewhere\" class=\"social\"><a href=\"https://www.linkedin.com/in/dalronjrobertson/\">LinkedIn</a><a href=\"https://github.com/AGuyNamedDJ\">GitHub</a><a href=\"https://x.com/dalron\" rel=\"me\" aria-label=\"X, @dalron\">X</a><a href=\"https://dalronrobertson.substack.com/\">Substack</a></nav><nav aria-label=\"Site information\"><a href=\"/legal/privacy\">Privacy</a><a href=\"/legal/terms\">Terms</a><a href=\"/sitemap\">Sitemap</a></nav></div><small>© 2026 Dalron J. Robertson</small>"}}/>
        <script defer src="/folio/reader.js" />
        <script defer src="/folio/plates.js" />
        <script defer src="/folio/anatomy.js" />
        <script defer src="/folio/camera.js" />
      </body>
    </html>
  );
}
