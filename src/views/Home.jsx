import Button from "../components/Button.jsx";
import Icon from "../components/Icon.jsx";
import portrait from "../assets/portrait.webp";
import { TAGLINE } from "../site.js";
import { BookButton, Cards, Closing, Hero, Section, StaticPage } from "./parts.jsx";

const PROBLEMS = [
  { icon: "invitation", title: "Nobody heard about it", text: "The right people never knew the dish was ready." },
  { icon: "clock", title: "It came too late", text: "Dinner was already over when it arrived." },
  { icon: "chair", title: "Nobody asked", text: "No one checked what the diners actually like." },
];

const YOU_GET = [
  { icon: "pin", title: "A clear picture.", text: "Where your research journey is today." },
  { icon: "magnifier", title: "The one thing holding it back.", text: "One main bottleneck, named plainly, not a long list of worries." },
  { icon: "signpost", title: "A next step you can take.", text: "Practical actions with a timeframe, like “find three champions in the next six months.”" },
];

/** Home: what this is. */
export default function Home() {
  return (
    <StaticPage>
      <Hero eyebrow={TAGLINE} title={<>Good research doesn’t always make it to the <em>table.</em></>} drawing="logo"
        sub="Like a great meal nobody came to eat, strong work can go unused for reasons that have nothing to do with quality. KARM helps you see where your research might get stuck, and what to try first.">
        <div className="actions rv">
          <BookButton />
          <Button href="/karm" variant="line">See how KARM works</Button>
        </div>
        <div className="trust rv">
          <img src={portrait} alt="" width="664" height="720" />
          <p>Created by <strong>Meenakshi Bharti</strong>, trained at LSE, working in knowledge mobilisation and research impact.</p>
        </div>
      </Hero>

      <Section id="problem" tone="card" label="The Problem" title="Great work. Empty table. What happened?" intro="It’s rarely about the cooking. It’s usually one of these.">
        <Cards items={PROBLEMS} />
        <p className="lead closer rv">Research goes the same way. Good work can sit on the shelf for reasons that have nothing to do with how good it is.</p>
      </Section>

      <Section id="what-karm-does" label="What KARM does, and what you get" title="A look at the whole road."
        intro={<>Think of KARM as the friend who walks your dish from the kitchen to the table and notices what’s getting in the way. We look at your research <em>before</em> it goes cold, so you can act while it still matters.</>}>
        <h3 className="sub">What you get</h3>
        <Cards items={YOU_GET} />
      </Section>

      <Section id="example" tone="night" label="Illustrative example" title="What it looks like in practice.">
        <div className="example">
          <div className="example__text">
            <p className="body rv">A university team has strong, well-tested research on reducing crop burning. The evidence is solid and the issue is urgent. But the team has few links with senior government officials, and the farmers affected never helped shape the work.</p>
            <p className="lead rv">The recipe is great. The road to the table isn’t. So the best next step isn’t more research. It’s building relationships with the people who make the decisions.</p>
            <a className="text-link rv" href="/stories">See more stories <span aria-hidden="true">→</span></a>
          </div>
          <div className="versus rv" role="img" aria-label="Before and after: strong research, weak pathway.">
            <div className="versus__side versus__side--strong">
              <Icon name="pot" />
              <p className="versus__label">Strong research</p>
              <span className="chip chip--strong">Strong</span>
            </div>
            <div className="versus__side versus__side--weak">
              <Icon name="door" />
              <p className="versus__label">Weak pathway</p>
              <span className="chip chip--weak">Weak</span>
            </div>
          </div>
        </div>
      </Section>

      <Closing title="Pull up a chair. Let’s walk your research to the table."
        text="Not sure where your research journey stands? Let’s talk it through and find out what’s helping, what’s holding it back, and what to try next." />
    </StaticPage>
  );
}
