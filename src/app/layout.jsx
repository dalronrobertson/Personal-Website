import "./globals.css";
import { author, origin } from "@/lib/site-meta";

export const metadata = {
  metadataBase: new URL(origin),
  title: { default: author, template: "%s | " + author },
  applicationName: author,
  referrer: "no-referrer",
  authors: [{ name: author, url: origin + "/" }],
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport = {
  width: "device-width", initialScale: 1, colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffdf7" },
    { media: "(prefers-color-scheme: dark)", color: "#141517" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script src="/folio/reading.js?v=copyright-year" />
        <link rel="stylesheet" href="/folio/editorial.css?v=15" />
        <link rel="stylesheet" href="/folio/excerpt.css" />
        <link rel="stylesheet" href="/folio/work.css?v=15" />
        <link rel="preload" href="/folio/inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/folio/newsreader.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a href="#site-content" className="skip">Skip to content</a>
        <header className="mast" suppressHydrationWarning dangerouslySetInnerHTML={{__html:"<a class=\"initials\" href=\"/\" aria-label=\"Dalron J. Robertson, home\">D<i>J</i>R</a><nav aria-label=\"Main\"><a href=\"/work\">Work</a><a href=\"/writing\">Writing</a><a href=\"/about\">About</a><a href=\"/life\">Photos</a></nav><button type=\"button\" class=\"palette\" data-theme-switch=\"\" aria-label=\"Switch between light and dark mode\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path class=\"moon\" d=\"M20.3 14.8A9 9 0 0 1 9.2 3.7a8.8 8.8 0 1 0 11.1 11.1Z\"></path><g class=\"sun\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"></circle><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5\"></path></g></svg></button>"}}/>
        {children}
        <footer id="contact" suppressHydrationWarning dangerouslySetInnerHTML={{__html:`<div class="line"><h2>Get in touch</h2><a class="mail" href="mailto:dalronj.robertson@gmail.com">dalronj.robertson@gmail.com</a></div><div class="line footlinks"><nav aria-label="Elsewhere" class="social"><a href="https://www.linkedin.com/in/dalronjrobertson/">LinkedIn</a><a href="https://github.com/dalronrobertson">GitHub</a><a href="https://x.com/dalron" rel="me" aria-label="X, @dalron">X</a><a href="https://dalronrobertson.substack.com/">Substack</a></nav><nav aria-label="Site information"><a href="/legal/privacy">Privacy</a><a href="/legal/terms">Terms</a><a href="/sitemap">Sitemap</a></nav></div><small>© <span data-copyright-year>${new Date().getUTCFullYear()}</span> Dalron J. Robertson</small>`}}/>
        <script defer src="/folio/reader.js?v=15" />
        <script defer src="/folio/plates.js" />
        <script defer src="/folio/anatomy.js?v=15" />
        <script defer src="/folio/camera.js?v=15" />
      </body>
    </html>
  );
}
