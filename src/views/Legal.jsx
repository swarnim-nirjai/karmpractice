import { COPYRIGHT, TRADE_MARK } from "../site.js";
import { EmailLink, StaticPage } from "./parts.jsx";

const Email = EmailLink;
const UPDATED = "12 December 2026";

/** A short legal page: its title, the date it last changed, and its sections side by side. */
function LegalPage({ title, children }) {
  return (
    <StaticPage>
      <section className="sec legal" aria-labelledby="page-title">
        <div className="sec__in">
          <p className="label">Last updated: {UPDATED}</p>
          <h1 className="display" id="page-title">{title}</h1>
          <div className="legal__columns">{children}</div>
        </div>
      </section>
    </StaticPage>
  );
}

/** The privacy policy. */
export function Privacy() {
  return (
    <LegalPage title="Privacy policy">
      <section>
        <h2 className="sub">Who I am</h2>
        <p>This site is run by Meenakshi Bharti (“I”) for KARM Practice. You can reach me at <Email />.</p>
      </section>
      <section>
        <h2 className="sub">What I collect, and why</h2>
        <ul>
          <li><strong>If you email me.</strong> When you write to me, including through the “Send Me a Message” button, which opens your own email app, I keep your email address and what you write, so I can reply.</li>
          <li><strong>When you visit.</strong> This site has no forms, no sign-up, no cookies, no analytics and no advertising trackers. Its fonts and pictures are served from the site itself. The company that hosts the site may keep standard server logs, such as your IP address, your browser and the pages you asked for, for a short time to keep the site secure and working.</li>
          <li><strong>Other sites.</strong> If you follow a link to LinkedIn or anywhere else, that site’s own privacy policy applies.</li>
        </ul>
      </section>
      <section>
        <h2 className="sub">Who sees your data</h2>
        <p>I don’t sell your data. It is held by the tools that run this site and my email, which handle it on my behalf. I won’t share it with anyone else unless you ask me to or the law requires it.</p>
      </section>
      <section>
        <h2 className="sub">How long I keep it</h2>
        <p>Emails to me: 8 months after our last message.</p>
      </section>
      <section>
        <h2 className="sub">Your choices</h2>
        <p>You can ask to see, correct or delete what I hold about you at any time. Email <Email />.</p>
      </section>
      <section>
        <h2 className="sub">Questions or complaints</h2>
        <p>Write to me first at <Email />, and I will reply within 5 days. You can also complain to the Data Protection Board of India.</p>
      </section>
      <section>
        <h2 className="sub">Children</h2>
        <p>This site is for adults and is not meant for anyone under 18.</p>
      </section>
      <section>
        <h2 className="sub">Changes</h2>
        <p>If I change this policy, I will update the date above.</p>
      </section>
    </LegalPage>
  );
}

/** The short terms of use. */
export function Terms() {
  return (
    <LegalPage title="Terms of use">
      <section>
        <h2 className="sub">Using this site</h2>
        <p>This site is run by Meenakshi Bharti for KARM Practice. By using it, you agree to these terms. If you don’t agree, please don’t use the site.</p>
      </section>
      <section>
        <h2 className="sub">Information, not advice</h2>
        <p>The site explains the KARM method and how research moves into use. It is general information, not professional advice for your own situation. The stories on it are illustrative examples.</p>
      </section>
      <section>
        <h2 className="sub">Copyright and trade marks</h2>
        <p>{COPYRIGHT} The words, pictures and method materials on this site belong to Meenakshi Bharti. {TRADE_MARK}</p>
        <p>You’re welcome to link to the site and to quote short passages with credit to KARM Practice. Please ask before reusing anything else.</p>
      </section>
      <section>
        <h2 className="sub">Other sites</h2>
        <p>Links to other sites are there for your convenience. I’m not responsible for what they say or do.</p>
      </section>
      <section>
        <h2 className="sub">Our responsibility</h2>
        <p>I take care to keep the site accurate and working, but it is provided as it is, and I can’t promise it will always be complete, current or available. Nothing in these terms limits any rights you have by law.</p>
      </section>
      <section>
        <h2 className="sub">Changes and questions</h2>
        <p>If I change these terms, I will update the date above. Questions are welcome at <Email />.</p>
      </section>
    </LegalPage>
  );
}
