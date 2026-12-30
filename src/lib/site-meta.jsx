import { collections } from "./collections";

export const origin = "https://dalronjrobertson.com";
export const author = "Dalron J. Robertson";
const person = { "@id": origin + "/#person" };
const site = { "@id": origin + "/#website" };

const books = [
  ["echoes", "Circuit Breakers: Echoes of Innovation", "9798303353480", "echoes-front.png"],
  ["imperfections", "Circuit Breakers: Imperfections", "9798319464262", "imperfections-front.jpg"],
  ["love", "To Love Ignorantly: Love's Memoir", "9798341897038", "memoir-front.jpg"],
].map(([slug, name, isbn, image]) => ({
  "@type": "Book", "@id": origin + "/writing#volume-" + slug,
  url: origin + "/writing#volume-" + slug, author: person, name, isbn,
  bookFormat: "https://schema.org/Paperback", inLanguage: "en",
  image: origin + "/folio/" + image,
}));

const pages = [
  ["/", "Research, pharmacy and writing", "Dalron J. Robertson is the founder and CEO of NaS Research, a PharmD candidate at Chicago State University and the author of two novels and a memoir.", "WebPage"],
  ["/about", "About and experience", "Explore Dalron J. Robertson’s path from biology in Mississippi to clinical pharmacy in Chicago, including his education, experience, résumé and CV.", "ProfilePage"],
  ["/work", "Computational research and software", "Explore Dalron J. Robertson’s work at NaS Research on breast cancer subtypes, ClinVar conflicts and interactive 3D anatomy models.", "CollectionPage"],
  ["/writing", "Books and essays", "Read excerpts from Dalron J. Robertson’s two Circuit Breakers novels and his memoir, To Love Ignorantly. Find editions, essays and scientific writing.", "CollectionPage"],
  ["/life", "Photo journal", "See Chicago at dusk, graduation portraits and photographs from Gatlinburg and the Texas State Fair in Dalron J. Robertson’s photo journal.", "CollectionPage"],
  ["/legal/privacy", "Privacy policy", "How this site remembers your theme, delivers photographs and handles email, external links and technical information."],
  ["/legal/terms", "Terms of service", "Terms for using Dalron J. Robertson’s writing, photographs, research and educational models, with guidance on reuse and external links."],
  ["/sitemap", "Site map", "Find Dalron J. Robertson’s research projects, books, essays, photo albums, professional experience and site policies."],
  ...collections.map(c => ["/creative-studio/" + c.slug, c.name,
    c.metaDescription || c.description.replace("where I earned my", "where Dalron J. Robertson earned his").replace("my 2025 trip", "Dalron J. Robertson’s 2025 trip"),
    "ImageGallery"]),
];

export const routes = pages.map(([path, heading, description, type = "WebPage"]) => {
  const title = path === "/" ? author + " | " + heading : heading + " | " + author;
  const card = (path.slice(1).replaceAll("/", "-") || "home") + ".png";
  const url = origin + path;
  const image = origin + "/share/" + card;
  return { path, title, heading, description, type, card, url, image };
});

export function pageMetadata(path) {
  const { title, url, description, image, type } = routes.find(r => r.path === path);
  const alt = title + ({
    "/": " — graduation portrait", "/about": " — graduation portrait",
    "/work": " — NaS model of the air sacs of the lung",
    "/life": " — Chicago River at dusk", "/writing": " — Circuit Breakers and To Love Ignorantly covers",
  }[path] || "");
  return {
    title: { absolute: title }, description, alternates: { canonical: url },
    openGraph: {
      type: type === "ProfilePage" ? "profile" : "website",
      title, description, url, siteName: author, locale: "en_US",
      images: [{ url: image, alt, width: 1200, height: 630, type: "image/png" }],
    },
    twitter: { card: "summary_large_image", creator: "@dalron", title, description, images: [{ url: image, alt }] },
  };
}

export function PageSchema({ path }) {
  const { title, description, url, type, image } = routes.find(r => r.path === path);
  const writing = path === "/writing";
  const graph = [
    {
      "@type": "Person", ...person, name: author, url: origin + "/",
      image: origin + "/folio/graduation-800.webp",
      jobTitle: "Founder and CEO", worksFor: { "@type": "Organization", name: "NaS Research", url: "https://nasresearch.bio/" },
      alumniOf: ["Jackson State University", "Mississippi College"].map(name => ({ "@type": "CollegeOrUniversity", name })),
      affiliation: { "@type": "CollegeOrUniversity", name: "Chicago State University" },
      sameAs: ["https://www.linkedin.com/in/dalronjrobertson/", "https://github.com/dalronrobertson", "https://x.com/dalron", "https://dalronrobertson.substack.com/"],
    },
    { "@type": "WebSite", ...site, name: author, url: origin + "/", publisher: person, inLanguage: "en" },
    {
      "@type": type, "@id": url + "#webpage", url, name: title, description,
      isPartOf: site, inLanguage: "en", author: person, image,
      ...(path === "/about" || path === "/" ? { mainEntity: person } : {}),
      ...(writing ? { mainEntity: books.map(b => ({ "@id": b["@id"] })) } : {}),
    },
    ...(writing ? books : []),
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
