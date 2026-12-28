export const metadata = {
  "title": {
    "absolute": "Sitemap | Dalron J. Robertson"
  },
  "alternates": {
    "canonical": "https://dalronjrobertson.com/sitemap"
  },
  "description": "All pages and albums on Dalron J. Robertson’s website."
};

const content = "<main><header class=\"opening\"><h1>Sitemap</h1></header><section class=\"chapter\" id=\"pages\" aria-labelledby=\"pages-heading\"><div class=\"line section-heading\"><h2 id=\"pages-heading\">Pages</h2></div><ul class=\"index\"><li><a href=\"/\">Home</a></li><li><a href=\"/work\">Work</a></li><li><a href=\"/writing\">Writing</a></li><li><a href=\"/about\">About</a></li><li><a href=\"/life\">Photos</a></li><li><a href=\"/#contact\">Contact</a></li><li><a href=\"/legal/privacy\">Privacy</a></li><li><a href=\"/legal/terms\">Terms</a></li></ul></section><section class=\"chapter\" id=\"albums\" aria-labelledby=\"albums-heading\"><div class=\"line section-heading\"><h2 id=\"albums-heading\">Photo albums</h2></div><ul class=\"index\"><li><a href=\"/creative-studio/9-1-2023\">Chicago River at Sunset</a></li><li><a href=\"/creative-studio/masters-graduation\">Master’s Graduation</a></li><li><a href=\"/creative-studio/gatlinburg-25\">Gatlinburg</a></li><li><a href=\"/creative-studio/apple-day-23\">Apple Day</a></li><li><a href=\"/creative-studio/chicago-marathon-23\">Chicago Marathon Week</a></li><li><a href=\"/creative-studio/texas-state-fair\">Texas State Fair</a></li><li><a href=\"/creative-studio/bachelors-graduation\">Bachelor’s Graduation</a></li></ul></section></main>";

export default function Page() {
  return <div id="site-content" tabIndex={-1} suppressHydrationWarning dangerouslySetInnerHTML={{__html:content}} />;
}
