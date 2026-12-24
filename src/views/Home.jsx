import Button from "../components/Button.jsx";
import Scene from "../components/Scene.jsx";
import portrait from "../assets/portrait.webp";
import { TAGLINE, TAGLINE_CLOSE } from "../site.js";
import { BookButton, Cards, Closing, Section, StaticPage, StoryThumbs } from "./parts.jsx";

/** The hero’s cut-out layers in front of its sky: the hills, the road and planes, the desk. They drift where the hero film does not play, as on a slow connection. */
const HERO_LAYERS = [
  { file: "karm-home-hero-hills", depth: 0.5 },
  { file: "karm-home-hero-near", depth: 0.75 },
  { file: "karm-home-hero-desk", depth: 1 },
];

/** Four moments in a research journey, and the question each one raises. */
const STUCK = [
  ["Before research begins", "Are we asking questions that matter to the people who might use the findings?"],
  ["While research develops", "Are the right people involved, and are the conditions for uptake being built?"],
  ["When research reaches practice", "Who will act on it, and what might prevent that from happening?"],
  ["After adoption", "Who will keep it going when the original project ends?"],
];

const UNDERSTAND = [
  { icon: "pin", title: "Where you are", text: "What stage has your research reached?" },
  { icon: "route", title: "What’s helping or getting in the way", text: "Which conditions are supported by evidence, and what remains uncertain?" },
  { icon: "magnifier", title: "What matters most", text: "Which constraints deserve attention?" },
  { icon: "signpost", title: "What to do next", text: "Practical actions, responsibilities and opportunities for learning." },
];

/** Home: what this is. */
export default function Home() {
  return (
    <StaticPage>
      <section className="sec hero hero--film" aria-labelledby="page-title">
        <div className="hero__stage">
          <Scene scene="homeHero" eager className="hero__scene" back="karm-home-hero-back" layers={HERO_LAYERS} film="karm-home-hero" />
          <div className="hero__over">
            <p className="label">{TAGLINE}</p>
            <h1 className="display" id="page-title">Good research deserves a journey beyond the page.</h1>
          </div>
        </div>
        <div className="sec__in hero__after">
          <p className="lead hero__sub rv">Research doesn’t become useful simply because it exists. People need to find it, understand it, act on it and keep using it.</p>
          <div className="hero__more">
            <p className="body rv">KARM Practice helps you understand that journey, identify what might get in the way, and decide what to do next.</p>
            <p className="body rv">Whether you’re planning a new project, trying to move existing research into practice, or wondering how to sustain change, KARM helps you understand the journey and what it might need next.</p>
            <div className="actions rv">
              <BookButton>Discuss a Research Journey</BookButton>
              <Button href="/karm" variant="line">See how KARM works</Button>
            </div>
            <div className="trust rv">
              <img src={portrait} alt="" width="664" height="720" />
              <p>Created by <strong>Meenakshi Bharti</strong>, trained at LSE, working in knowledge mobilisation and research impact.</p>
            </div>
          </div>
        </div>
      </section>

      <Section id="problem" tone="card" label="The problem" title="Why does research get stuck?">
        <div className="prose">
          <p className="lead rv">Research journeys rarely follow a straight line.</p>
          <p className="body rv">Even when the evidence is strong, questions remain:</p>
        </div>
        <ol className="stages">
          {STUCK.map(([stage, question]) => (
            <li key={stage} className="rv">
              <h3>{stage}</h3>
              <p>{question}</p>
            </li>
          ))}
        </ol>
        <div className="prose closer">
          <p className="lead rv">KARM helps make these questions visible while there’s still time to act.</p>
          <p className="body rv">Whether you’re trying to influence policy, bring an innovation into use or sustain a promising change, this is the right place for you.</p>
          <p className="aside-line rv">{TAGLINE_CLOSE}</p>
        </div>
      </Section>

      <Section id="what-karm-does" label="What KARM does" title="A clearer picture of your research journey."
        intro={<>Think of KARM as the friend who helps build the path for your research to reach the right people, resources and notices what’s getting in the way. We look at your research <em>before</em> it goes unnoticed, so you can act while it still matters.</>}>
        <h3 className="sub">KARM helps you understand:</h3>
        <Cards items={UNDERSTAND} className="cards--four" />
      </Section>

      <Section id="example" tone="night" label="Illustrative example" title="What it looks like in practice.">
        <div className="example">
          <div className="example__text">
            <p className="body rv">A university team has strong, well-tested research on reducing crop burning. The evidence is solid and the issue is urgent. But the team has few links with senior government officials, and the farmers affected never helped shape the work.</p>
            <p className="lead rv">The evidence is great. The journey forward isn’t. So the best next step isn’t more research. It’s building relationships with the people who make the decisions.</p>
            <a className="text-link rv" href="/stories">See more stories <span aria-hidden="true">→</span></a>
          </div>
          <Scene scene="homeCropBurning" className="example__scene rv" />
        </div>
        <StoryThumbs className="example__thumbs" />
      </Section>

      <Closing scene="homeClosing" title="Pull up a chair. Let’s build a path forward."
        text="Not sure where your research journey stands? Let’s talk it through and find out what’s helping, what’s holding it back, and what to try next."
        foot={TAGLINE_CLOSE}>
        <BookButton variant="dark">Discuss a Research Journey</BookButton>
      </Closing>
    </StaticPage>
  );
}
