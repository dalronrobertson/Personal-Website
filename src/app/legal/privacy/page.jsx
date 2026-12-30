import { PageSchema, pageMetadata } from "@/lib/site-meta";
export const metadata = pageMetadata("/legal/privacy");

const content = "<main class=\"legal-page light-section\"><section class=\"legal-document\"><h1>Privacy Policy</h1><p>Updated <time datetime=\"2026-12-30\">December 30, 2026</time></p><div><p>I’m Dalron J. Robertson. You can browse my work here without creating a profile or filling out a form.</p></div><div><h2>Your preferences</h2><p>If you choose light or dark mode, this site saves that choice in your browser’s local storage. Clearing this site’s data removes it. The instant camera uses photographs from my journal. It doesn’t access your camera or ask you to upload anything.</p></div><div><h2>Visits and photographs</h2><p>Hosting and image providers may process your IP address, browser information, requested pages and files, and request times to deliver the site, protect it and measure traffic. Gallery previews load through dalronjrobertson.com. Opening an original can take you directly to Amazon S3.</p></div><div><h2>Cookies and tracking</h2><p>The site’s own code doesn’t set advertising cookies or track you across websites. Hosting services may use cookies for access and security. You can manage cookies and site data in your browser.</p></div><div><h2>Email</h2><p>Selecting my email address opens your email app. If you send a message, I receive your address and whatever you include. Your email provider and mine process the message. Please leave out medical records and sensitive health information.</p></div><div><h2>Other sites</h2><p>Booksellers, social networks and other linked sites have their own privacy practices. If you follow a link, the destination receives your request. Purchases and subscriptions happen on those sites.</p></div><div><h2>Changes and questions</h2><p>This page shows the latest notice and its revision date. For privacy questions or to ask about information you’ve sent me, email <a href=\"mailto:dalronj.robertson@gmail.com\">dalronj.robertson@gmail.com</a>.</p></div></section></main>";

export default function Page() {
  return (
    <>
      <PageSchema path="/legal/privacy" />
      <div id="site-content" tabIndex={-1} suppressHydrationWarning dangerouslySetInnerHTML={{__html:content}} />
    </>
  );
}
