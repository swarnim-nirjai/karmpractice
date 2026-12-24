import Button from "../components/Button.jsx";
import Icon from "../components/Icon.jsx";
import { Closing, Hero, Section, StaticPage } from "./parts.jsx";

/** The three ways of working, each with who it suits and what you leave with. */
const APPROACHES = [
  {
    id: "explore", name: "Explore", icon: "question", when: "When you’re finding out where to begin.",
    text: [
      "Good impact journeys often start with good questions.",
      "Who might use your research? What could it change? Who needs to be involved?",
      <>Through <strong>Research Journey Clinics</strong> and <strong>Rapid Reviews</strong>, we help you explore the possibilities, recognise potential challenges and identify practical first steps.</>,
    ],
    best: "Doctoral researchers, early-career researchers, research teams and those developing new projects.",
    leave: "A clear direction and a practical starting point.",
    button: "Start Exploring",
  },
  {
    id: "diagnose", name: "Diagnose", icon: "magnifier", when: "When you need a clearer picture.",
    text: [
      "Sometimes research isn’t moving forward as expected. Other times, things are going well, and you want to understand what could help them continue.",
      <>A <strong>KARM Journey Diagnostic</strong> takes a closer look at what’s helping, what might be getting in the way and what still needs to be understood.</>,
      "We don’t assume something is wrong. We look at the evidence and the journey as it stands.",
    ],
    best: "Universities, research funders, government teams, NGOs and innovation programmes.",
    leave: "A structured assessment and practical recommendations for what comes next.",
    button: "Start Diagnostic",
  },
  {
    id: "strengthen", name: "Strengthen", icon: "handshake", when: "When you’re ready to move forward.",
    text: [
      "Understanding your journey is one thing. Taking the next step is another.",
      <>Through <strong>Mobilisation Strategies</strong> and <strong>Learning Partnerships</strong>, we help you strengthen relationships, explore routes towards adoption and think about what will keep change going.</>,
      "Because getting research into use matters. But making that change last matters too.",
    ],
    best: "Research teams and organisations looking to strengthen or sustain their impact pathways.",
    leave: "A practical way forward, with clearer priorities and responsibilities.",
    button: "Start Strengthening",
  },
];

/** Practice: how it can help. */
export default function Practice() {
  return (
    <StaticPage>
      <Hero eyebrow="Practice" title="Working with KARM Practice." drawing="practice" artClass="wash wash--rose"
        sub="Every research journey needs something different.">
        <p className="body rv">Some research is just beginning. Some are finding their way into policy or practice. And some have already made a difference, but need support to make that change last.</p>
        <p className="body rv">Wherever you are, KARM Practice helps you understand your journey, see what matters, and decide what to do next.</p>
        <p className="body rv">We work with researchers and organisations through three simple approaches.</p>
      </Hero>

      <Section id="approaches" tone="card" label="Three simple approaches" labelledBy="approaches-title">
        <h2 className="visually-hidden" id="approaches-title">Three simple approaches</h2>
        <ol className="ways">
          {APPROACHES.map(({ id, name, icon, when, text, best, leave, button }, i) => (
            <li key={id} id={id} className="way rv">
              <div className="way__top">
                <span className="way__n" aria-hidden="true">{i + 1}</span>
                <Icon name={icon} />
              </div>
              <h3 className="way__name">{name}</h3>
              <p className="way__when">{when}</p>
              {text.map((line, k) => <p key={k} className="way__text">{line}</p>)}
              <dl>
                <div><dt>Best for</dt><dd>{best}</dd></div>
                <div><dt>You leave with</dt><dd>{leave}</dd></div>
              </dl>
              <Button href={`/chat?start=${id}`} variant="line" arrow className="way__go">{button}</Button>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="how-we-work" label="How we work" title="Thoughtfully. Practically. Together.">
        <div className="prose">
          <p className="lead rv">Every journey is different, so we don’t begin with ready-made answers.</p>
          <p className="body rv">We listen, look at the evidence and work with you to understand what matters most.</p>
          <p className="body rv">KARM is an emerging methodology, continuing to develop through practical application, feedback and validation.</p>
          <p className="lead closer rv">Our aim is simple: to make the journey clearer, without making it more complicated.</p>
        </div>
      </Section>

      <Closing scene="practiceTalk" title="Not sure where your research journey stands?"
        text={[
          "That’s absolutely fine.",
          "You don’t need a finished impact plan or all the answers.",
          "Whether you’re starting something new, facing a challenge or thinking about what comes next, we begin with a conversation.",
          "Sometimes, that’s the best place to start.",
        ]} />
    </StaticPage>
  );
}
