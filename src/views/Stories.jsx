import Icon from "../components/Icon.jsx";
import { SignupForm } from "../components/Forms.jsx";
import { Closing, Hero, Plates, Section, StaticPage } from "./parts.jsx";

const FOUND = [
  ["Credibility", "strong", "Peer-reviewed, with robust field data"],
  ["Salience", "strong", "Directly relevant to live air quality decisions"],
  ["Legitimacy", "plausible", "Farmers were consulted late, not throughout"],
  ["Trust", "weak", "Few existing links with senior government officials"],
  ["Co-creation", "weak", "Farmers and extension officers didn’t help shape the work"],
  ["Network reach", "weak", "No clear route to the people who decide"],
];
const FILL = { strong: "full", plausible: "half", weak: "empty" };

const SUGGESTS = [
  { icon: "handshake", area: "Trust", text: "Set up regular meetings between researchers and the government department.", when: "Within six months" },
  { icon: "seedling", area: "Co-creation", text: "Invite farmer panels to shape how the findings are put into practice.", when: "Within six months" },
  { icon: "signpost", area: "Network reach", text: "Find three policy champions.", when: "Within twelve months" },
];

const IDEAS = [
  ["Outputs are not outcomes", "A journal article can be flawless and change nothing. A short briefing note can shift a major decision. A published paper is a dish on the pass, not a meal eaten."],
  ["One locked door", "Five strong areas can’t make up for one weak one. A great kitchen with a locked dining room still feeds nobody."],
  ["Who needs to do what differently?", "If you can’t name the person and the change, you don’t yet have a route to impact. “Raise awareness” is not a behaviour."],
  ["A dish tasted once", "A policy that changes, then quietly changes back, was adopted but not kept. Lasting change needs an owner, support and a place in everyday routines."],
  ["The messenger matters", "A strong study can be ignored simply because the people who could use it have never worked with the researchers. Trust is built before the report lands."],
];

/** Stories: examples and thinking. */
export default function Stories() {
  return (
    <StaticPage>
      <Hero eyebrow="Stories" title="Stories from the road between kitchen and table." drawing="book"
        sub="Real-feeling examples and short thoughts on why good research does or doesn’t travel, and what helps it get there.">
        <ul className="tabs rv" aria-label="On this page">
          <li><a href="#featured">Strong research, weak pathway</a></li>
          <li><a href="#ideas">Little thoughts</a></li>
          <li><a href="#more">More on the way</a></li>
        </ul>
      </Hero>

      <Section id="featured" tone="card" label="Illustrative example" title="Strong research, weak pathway.">
        <div className="case">
          <div className="case__intro">
            <h3 className="sub">The research</h3>
            <p className="body rv">A university team has strong, well-tested research on reducing crop burning. The evidence is solid and the issue is urgent.</p>
          </div>

          <h3 className="sub">What KARM found</h3>
          <Plates fills={FOUND.map(([, rating]) => FILL[rating])} startHere={3} label="Six plates for the six areas: two full, one half-full and three empty, with Start here at the first empty one." />
          <div className="table-wrap rv">
            <table className="ratings">
              <thead><tr><th scope="col">Area</th><th scope="col">Rating</th><th scope="col">What KARM saw</th></tr></thead>
              <tbody>
                {FOUND.map(([area, rating, saw]) => (
                  <tr key={area}><th scope="row">{area}</th><td><span className={`chip chip--${rating}`}>{rating}</span></td><td>{saw}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="diagnosis rv">
            <h3 className="sub">The diagnosis</h3>
            <p className="lead">Three weak areas put this journey at <strong>critical risk</strong> of stalling, even though the research itself is excellent. The recipe is great. The road to the table isn’t.</p>
          </div>

          <h3 className="sub">What KARM suggests</h3>
          <ul className="cards actions-cards">
            {SUGGESTS.map(({ icon, area, text, when }) => (
              <li key={area} className="card rv">
                <Icon name={icon} />
                <h3>{area}</h3>
                <p>{text}</p>
                <p className="card__caption">{when}</p>
              </li>
            ))}
          </ul>

          <p className="lead closer rv"><strong>Takeaway:</strong> The best next step isn’t more research. It’s building the relationships that carry the research to the people who decide.</p>
        </div>
      </Section>

      <Section id="ideas" label="Short ideas" title="Little thoughts worth chewing on." intro="Quick reads on how we think about research journeys.">
        <ul className="ideas">
          {IDEAS.map(([idea, thought]) => (
            <li key={idea} className="rv">
              <details className="idea">
                <summary><Icon name="book" /><span>{idea}</span><i aria-hidden="true" /></summary>
                <p>{thought}</p>
              </details>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="more" tone="night" label="More on the way" title="More stories are coming.">
        <div className="more">
          <p className="lead rv">We’re building a library of anonymised journeys, showing what we looked at, what we found and what changed. We’ll share what worked, and what didn’t.</p>
          <div className="more__form rv">
            <h3 className="sub">Get new stories by email</h3>
            <p className="body">Optional. One email when a new story goes up.</p>
            <SignupForm />
          </div>
        </div>
      </Section>

      <Closing title="Wondering what your own story looks like?" text="Every research journey is different. Let’s find out where yours stands." />
    </StaticPage>
  );
}
