import Icon from "../components/Icon.jsx";
import { BookButton, Cards, Closing, Hero, Section, StaticPage, Steps } from "./parts.jsx";

const WHO = [
  { icon: "university", title: "Universities and research centres", text: "Plan impact before it’s needed. Prepare for REF-style submissions, review knowledge exchange work, and strengthen funding bids." },
  { icon: "coin", title: "Research funders", text: "Check how ready a portfolio is to make an impact, and spot risks before you invest." },
  { icon: "townhall", title: "Governments and public bodies", text: "Test whether evidence is ready to turn into policy, and whether a new approach can actually be put into practice." },
  { icon: "speech", title: "Think tanks", text: "Map who you need to reach, and find the gaps between your work and the decisions you want to influence." },
  { icon: "seedling", title: "NGOs and innovation programmes", text: "Understand why a programme isn’t spreading, and what would help it scale and stay in place." },
];

const OPTIONS = [
  { icon: "spoon", name: "Rapid Review", tag: "A quick taste test", time: "1 to 2 days", get: "A short diagnosis of where your journey stands and the main thing to watch", best: "A first look, or a proposal that’s due soon" },
  { icon: "bowl", name: "Journey Diagnostic", tag: "The full check-up", time: "2 to 6 weeks", get: "A full report covering all six areas, whether change will last, your main bottleneck and the risk of stalling", best: "A project, programme or output that matters" },
  { icon: "pot", name: "Mobilisation Strategy", tag: "The plan to get it served", time: "6 to 12 weeks", get: "A step-by-step roadmap with actions, owners and timeframes", best: "When you know the problem and need a way through" },
  { icon: "table", name: "Learning Partnership", tag: "A regular kitchen partner", time: "A year", get: "Ongoing monitoring and mentoring as your journey moves forward", best: "Teams or portfolios with several journeys to steer" },
];

const QUESTIONS = ["Where is the journey now?", "What’s working?", "What isn’t?", "What’s most likely to make it stall?", "What should happen next?"];

const INSIDE = [
  [<strong key="t">A one-page summary</strong>, " with your risk level (low, medium, high or critical) and your main bottleneck."],
  [<strong key="t">A “who needs to do what differently” statement</strong>, ", so the goal is specific and not vague."],
  [<strong key="t">A rating for each of the six areas</strong>, ", each with the evidence behind it."],
  [<strong key="t">A look at whether change will last:</strong>, " who owns it, what keeps it going, and how you’ll show it happened."],
  [<strong key="t">Practical next steps with timeframes</strong>, ", like “find three champions in the next six months.”"],
];

const START = [
  { icon: "speech", title: "We talk.", text: "You tell us about your research and where you think it’s headed. No preparation needed." },
  { icon: "handshake", title: "We agree.", text: "We suggest the right size of check-up, and what we’d need from you." },
  { icon: "signpost", title: "We get to work.", text: "You receive a clear diagnosis and a next step you can act on." },
];

/** Practice: how it can help. */
export default function Practice() {
  return (
    <StaticPage>
      <Hero eyebrow="Practice" title="Let’s get your research to the table." drawing="practice"
        sub="KARM Practice (Knowledge and Research Mobilisation Practice) works with you to find where your research journey might get stuck, and what to do about it.">
        <div className="actions rv"><BookButton /></div>
        <p className="hero__aside rv">Your research has come a long way. Let’s pour a cup and talk about what’s next.</p>
      </Hero>

      <Section id="who" tone="card" label="Who it’s for" title="For anyone who wants research to matter beyond publication."
        intro={<>Different kitchens, same question: <em>will this reach the people who need it?</em></>}>
        <Cards items={WHO} />
        <p className="note rv">Planning a project? Writing a bid? Wondering why good work isn’t gaining traction? This is a good place to start.</p>
      </Section>

      <Section id="ways" label="Four ways to work together" title="Pick the size of check-up that suits you."
        intro="Some people want a quick taste. Others want the full recipe reviewed. You choose.">
        <ul className="options">
          {OPTIONS.map(({ icon, name, tag, time, get, best }, i) => (
            <li key={name} className="option rv" style={{ "--rise": i }}>
              <Icon name={icon} />
              <h3>{name}</h3>
              <p className="option__tag">{tag}</p>
              <dl>
                <div><dt>Time</dt><dd>{time}</dd></div>
                <div><dt>What you get</dt><dd>{get}</dd></div>
                <div><dt>Best for</dt><dd>{best}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="receive" tone="night" label="What you’ll receive" title="Clear answers, not a pile of scores.">
        <div className="receive">
          <div>
            <p className="lead rv">Every diagnostic report answers five plain questions:</p>
            <ol className="five">
              {QUESTIONS.map((q) => <li key={q} className="rv">{q}</li>)}
            </ol>
            <h3 className="sub">Inside the report</h3>
            <ul className="points">
              {INSIDE.map((parts, i) => <li key={i} className="rv">{parts}</li>)}
            </ul>
          </div>
          <Report />
        </div>
        <p className="lead closer rv">We score what’s actually there, not what’s hoped for, and every recommendation links back to the bottleneck it’s meant to fix.</p>
      </Section>

      <Section id="start" label="How we start" title="It begins with a conversation.">
        <Steps items={START} />
        <p className="note rv">We’re currently inviting a small number of Founding Partners to pilot KARM at a reduced cost, and we share what we learn openly.</p>
      </Section>

      <Closing title="Not sure where your research journey stands?"
        text="Let’s talk it through. We’ll find out what’s helping, what’s holding it back, and what to try first." />
    </StaticPage>
  );
}

/** A sketch of the one-page summary: the risk level, and the bottleneck to start with. */
function Report() {
  const areas = [["Credibility", "strong"], ["Salience", "strong"], ["Legitimacy", "plausible"], ["Trust", "strong"], ["Co-creation", "strong"], ["Network reach", "weak"]];
  return (
    <figure className="report rv" aria-label="Sketch of a one-page summary report, showing the risk level and the bottleneck to start with.">
      <div className="report__head">
        <Icon name="report" />
        <div>
          <p className="report__kicker">One-page summary</p>
          <p className="report__title">Your research journey</p>
        </div>
      </div>
      <p className="report__risk">Risk level <span className="chip chip--plausible">Medium</span></p>
      <ul className="report__areas">
        {areas.map(([name, rating]) => (
          <li key={name} className={rating === "weak" ? "is-start" : undefined}>
            <span>{name}</span>
            {rating === "weak" && <span className="report__start">Start here</span>}
            <span className={`chip chip--${rating}`}>{rating}</span>
          </li>
        ))}
      </ul>
      <figcaption>An example layout only.</figcaption>
    </figure>
  );
}
