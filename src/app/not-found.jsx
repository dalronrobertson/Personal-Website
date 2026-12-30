export const metadata = {
  "title": "Page not found",
  "description": "This page could not be found. Return home or browse the site map.",
  "robots": {
    "index": false, "follow": false
  }
};

const content = "<main class=\"opening\"><h1>Page not found</h1><p class=\"prose\">Try the <a href=\"/\">home page</a> or browse the <a href=\"/sitemap\">sitemap</a>.</p></main>";

export default function Page() {
  return <div id="site-content" tabIndex={-1} suppressHydrationWarning dangerouslySetInnerHTML={{__html:content}} />;
}
