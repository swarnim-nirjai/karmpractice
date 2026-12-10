import Icon from "../components/Icon.jsx";
import { HelloForm } from "../components/Forms.jsx";
import { EMAIL, LINKEDIN, MAILTO } from "../site.js";
import { BookButton, Closing, Hero, Section, StaticPage, Steps } from "./parts.jsx";

const EXPECT = [
  { icon: "speech", title: "You tell us your story.", text: "What your research is about, who it’s for, and where you think it’s going. A few sentences is plenty." },
  { icon: "question", title: "We ask a few questions.", text: <>Simple ones, like <em>who needs to do what differently because of this work?</em> They help us see where your journey might get stuck.</> },
  { icon: "signpost", title: "We find a next step.", text: "You’ll leave with a clearer picture of where things stand and what to try first, even if we never work together." },
];

const FAQ = [
  ["How long is it?", "30 minutes, in-person or a video call."],
  ["What does it cost?", "Free for a first chat."],
  ["Who is it for?", "Researchers, universities, funders, governments, think tanks, NGOs and innovation programmes. If you want research to matter beyond publication, you’re in the right place."],
  ["Do we need a finished project?", "No. Early ideas, funding bids and published work are all welcome."],
  ["What happens to what I share?", <>It stays between us. Read the <a href="#privacy">privacy notice</a>.</>],
];

/** Chat: let's talk. */
export default function Chat() {
  return (
    <StaticPage>
      <Hero eyebrow="Chat" title="Let’s get together and talk about your research." drawing="engage"
        sub="No forms to fill in beforehand, no jargon, no pressure. Just a friendly chat about where your research is headed.">
        <div className="actions rv"><BookButton /></div>
      </Hero>

      <Section id="expect" tone="card" label="What to expect" title="What happens in the conversation?"
        intro="Think of it as a first chat over the kitchen counter. We’re just seeing what’s cooking.">
        <Steps items={EXPECT} />
        <p className="note rv">No preparation needed. Come with the research as it is, rough edges and all.</p>
      </Section>

      <Section id="good-to-know" label="Good to know" title="A few things before we start.">
        <dl className="qa">
          {FAQ.map(([q, a]) => <div key={q} className="rv"><dt>{q}</dt><dd>{a}</dd></div>)}
        </dl>
      </Section>

      <Section id="quietly" tone="night" label="Not ready to talk?" title="Prefer to start quietly?" intro="That’s completely fine. Some people like to look around first.">
        <ul className="cards links">
          <li className="card rv">
            <Icon name="report" />
            <h3>Take the 5-minute Journey Check</h3>
            <p className="card__caption">Coming soon</p>
          </li>
          <li className="card rv">
            <Icon name="book" />
            <h3><a href="/stories">Read the stories <span aria-hidden="true">→</span></a></h3>
          </li>
          <li className="card rv">
            <Icon name="route" />
            <h3><a href="/karm">Learn how KARM works <span aria-hidden="true">→</span></a></h3>
          </li>
        </ul>
      </Section>

      <Section id="hello" label="Other ways to reach the Founder" title="Or just say hello." intro="If you’d rather write than book, send me a note. I read every message myself.">
        <div className="hello">
          <ul className="hello__ways">
            <li className="rv"><Icon name="mail" /><div><p className="hello__kind">Email</p><a href={MAILTO}>{EMAIL}</a></div></li>
            <li className="rv"><Icon name="linkedin" /><div><p className="hello__kind">LinkedIn</p><a href={LINKEDIN} target="_blank" rel="noopener">linkedin.com/in/meenakshi-b10</a></div></li>
          </ul>
          <div className="hello__form rv">
            <h3 className="sub">Tell me a little about your research journey.</h3>
            <p className="body">Your name, your organisation, and one line on your research.</p>
            <HelloForm />
          </div>
        </div>
      </Section>

      <Closing title="Your research has come a long way. Let’s help it reach the table.">
        <BookButton variant="dark" />
      </Closing>
    </StaticPage>
  );
}
