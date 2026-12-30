import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/legal/terms");

const content = "<main class=\"legal-page light-section\"><section class=\"legal-document\"><h1>Terms of Service</h1><p>Updated <time datetime=\"2026-12-30\">December 30, 2026</time></p><div><p>This is my personal portfolio. These terms cover the writing, photographs, research and interactive features I share here.</p></div><div><h2>Research and health</h2><p>My writing, research and 3D models are for information and education. The models illustrate anatomy and have no role in diagnosing or treating a condition. For questions about your own care, speak with a qualified health professional.</p></div><div><h2>Writing and photographs</h2><p>You’re welcome to link to these pages. For permission to republish my writing, book excerpts or photographs, contact me. Copyright exceptions such as fair use and any applicable licenses still apply.</p></div><div><h2>Other people’s work</h2><p>Third-party marks, software, fonts, research and other materials belong to their respective rights holders. Their licenses and terms apply.</p></div><div><h2>External links</h2><p>When you visit a linked site, its terms and privacy practices apply. Booksellers handle orders, payments and returns. I don’t process purchases here.</p></div><div><h2>Updates and contact</h2><p>This page shows the current terms and revision date. For questions or permission requests, email <a href=\"mailto:dalronj.robertson@gmail.com\">dalronj.robertson@gmail.com</a>. For details on site data, see the <a href=\"/legal/privacy\">privacy policy</a>.</p></div></section></main>";

export default function Page() {
  return (
    <>
      <PageSchema path="/legal/terms" />
      <div id="site-content" tabIndex={-1} suppressHydrationWarning dangerouslySetInnerHTML={{__html:content}} />
    </>
  );
}
