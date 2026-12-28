export const metadata = {
  "title": "Page not found",
  "robots": {
    "index": false
  }
};

const content = "<main class=\"opening\"><h1>Page not found</h1><p class=\"prose\">Try the <a href=\"/\">home page</a> or browse the <a href=\"/sitemap\">sitemap</a>.</p></main>";

export default function Page() {
  return <div id="site-content" tabIndex={-1} suppressHydrationWarning dangerouslySetInnerHTML={{__html:content}} />;
}
