import Button from "../components/Button.jsx";
import Drawing from "../components/Drawing.jsx";
import Painting from "../components/Painting.jsx";
import portrait from "../assets/portrait.webp";
import team from "../assets/story/team.webp";
import pages from "../assets/story/pages.webp";
import meeting from "../assets/story/meeting.webp";
import family from "../assets/story/family.webp";
import lamppost from "../assets/story/lamppost.webp";
import lamp from "../assets/story/lamp.webp";
import { TAGLINE } from "../site.js";
import "./Karm.css";

/**
 * The KARM page: the method, read downwards, with the one line drawing its way through it.
 * Every place the line draws is marked with data-art (see src/engine); the rest is text.
 */
export default function Karm() {
  return (
    <>
      <Intro />
      <CheckUp />
      <Journey />
      <SixThings />
      <WillItLast />
      <WeakestLink />
      <HowItWorks />
      <Next />
    </>
  );
}

function Intro() {
  return (
    <section className="chapter" id="intro" aria-labelledby="karm-title">
      <div className="block home">
        <Drawing name="logo" exit="left" className="home__art" label="The KARM Practice logo: one line drawn as a spiral, cut through by a diagonal." />
        <div className="home__text">
          <div className="journey">
            <svg viewBox="0 0 440 24" aria-hidden="true">
              <path className="ink" pathLength="1" style={{ "--dur": "1.3s", "--delay": "1.1s" }} d="M8 12 H218" />
              <path className="dash" d="M226 12 H424" />
              <circle className="dot d1" cx="8" cy="12" r="5" />
              <circle className="dot dot--pub d2" cx="220" cy="12" r="7" />
              <circle className="dot ring d3" cx="430" cy="12" r="5.5" />
            </svg>
            <ol><li>Kitchen</li><li>Table</li><li>Menu</li></ol>
          </div>
          <h1 className="display" id="karm-title">Where does your research <span className="hl">get stuck?</span></h1>
          <p className="lead rv">KARM is a simple way to look at the road your research travels, from first finding to lasting change, and to spot where it might slow down.</p>
        </div>
        <div className="home__points" data-art="points" data-notes="first finding|slowing down?|lasting change" />
      </div>
    </section>
  );
}

function CheckUp() {
  return (
    <section className="chapter" id="check-up" aria-labelledby="check-up-title">
      <div className="block why-a">
        <h2 className="display" id="check-up-title">A check-up for your research journey.</h2>
        <p className="lead rv">Most research has a plan for the cooking: the question, the method, the report. Far fewer have a plan for getting the dish to the table, and keeping it there.</p>
      </div>

      <div className="block row why-b">
        <div className="why-b__text">
          <p className="body rv">KARM, short for <strong>Knowledge Adoption and Research Mobilisation</strong>, is a method for spotting where that journey is likely to get stuck, and what may help most.</p>
        </div>
        <Drawing name="why" label="One-line drawing: a hand rising out of a ring, lifting a cube." />
      </div>

      <div className="block why-quote">
        <blockquote className="quote rv">
          <p>Most approaches ask, “What impact happened?”<br />KARM asks, “<em>Where might this journey stall, and what should we do about it?</em>”</p>
        </blockquote>
        <div className="underline" data-art="underline" />
      </div>

      <div className="block why-outro">
        <p className="lead rv">It’s like checking the road before a long drive, rather than counting the miles afterwards. KARM checks how ready your research is to make an impact. <span className="hl">It doesn’t measure the impact itself.</span></p>
      </div>
    </section>
  );
}

/** The five steps, one painting each, and the step most methods skip marked. */
const STEPS = [
  { src: team, alt: "Painting: a research team round a laptop, hands taking notes.", step: "Make it", daily: "Cook it" },
  { src: pages, alt: "Painting: hands holding a tablet beside printed pages of charts.", step: "Share it", daily: "Serve it" },
  { src: meeting, alt: "Painting: a meeting round a table, the KARM spiral lit above it.", step: "Decide", daily: "Choose it" },
  { src: family, alt: "Painting: a wooden house, a family of three figures, and a key.", step: "Use it", daily: "Taste it", wide: true },
  { src: lamppost, alt: "Painting: a lamp post over a city, its light the KARM spiral.", step: "Keep it", daily: "Order again", skipped: true },
];

function Journey() {
  return (
    <section className="chapter" id="journey" aria-labelledby="journey-title">
      <div className="block story-intro">
        <h2 className="display" id="journey-title">The journey KARM looks at</h2>
        <p className="lead rv">Most of us plan for the first step. KARM looks at all five, right through to the last.</p>
        <p className="body rv">We’ve simplified the journey into five steps here. The full method has eight stages, from Discovery to Durability.</p>
      </div>

      {STEPS.map(({ src, alt, step, daily, wide, skipped }, i) => (
        <div key={step} className={skipped ? "block row beat beat--skipped" : "block row beat"}>
          <Painting src={src} alt={alt} width={960} height={wide ? 540 : 960} seed={i * 7919 + 13} pass={i % 2 ? "under" : "over"} className="beat__painting" />
          <div className="beat__text">
            <p className="step__num">Step {i + 1}</p>
            <h3 className="display beat__title">{step}</h3>
            <p className="step__in rv">In daily analogy</p>
            <p className="sub step__daily rv">{daily}</p>
            {skipped && <p className="step__flag rv"><span className="hl">The step most methods skip.</span></p>}
          </div>
        </div>
      ))}

      <div className="block row beat beat--end">
        <Painting src={lamp} alt="Painting: a lamp whose glass holds the KARM spiral." width={960} height={960} seed={5 * 7919 + 13} pass="over" className="beat__painting" />
        <div className="beat__text">
          <p className="lead rv">A dish can be tasted once and forgotten. <strong>Real impact is when it stays on the menu.</strong></p>
        </div>
      </div>
    </section>
  );
}

const READY = [
  ["Credibility", "Is the evidence sound?", "Is the recipe reliable?"],
  ["Salience", "Does it help a real decision, at the right time?", "Is it what people are hungry for tonight?"],
];
const TRAVEL = [
  ["Legitimacy", "Was the process fair and inclusive?", "Were the right people at the table?"],
  ["Trust", "Do people trust who is sharing it?", "Do the diners trust the cook?"],
  ["Co-creation", "Did the people who’d use it help shape it?", "Did the diners help plan the menu?"],
  ["Network reach", "Can it reach people who can act on it?", "Is there a door from the kitchen to the dining room?"],
];

const Things = ({ list }) => (
  <ul className="offers things">
    {list.map(([name, question, daily]) => (
      <li key={name} className="rv"><strong>{name}</strong>{question}<em>{daily}</em></li>
    ))}
  </ul>
);

function SixThings() {
  return (
    <section className="chapter" id="six-things" aria-labelledby="six-title">
      <div className="block row banner">
        <div className="banner__text">
          <h2 className="display" id="six-title">What helps a dish reach the table?</h2>
          <p className="lead">KARM looks at six things. Think of them as six questions a good host would ask.</p>
        </div>
        <Drawing name="practice" label="One-line drawing: a figure finding a way through a maze of paths." />
      </div>

      <div className="block six">
        <h3 className="sub">First, is it ready to leave the kitchen?</h3>
        <Things list={READY} />
      </div>

      <div className="block six">
        <h3 className="sub">Then, can it travel?</h3>
        <Things list={TRAVEL} />
      </div>

      <div className="block six-close">
        <p className="lead rv"><span className="hl">Good research needs both.</span> A great recipe nobody can reach goes uneaten, and so does a well-connected cook with a doubtful recipe.</p>
      </div>
    </section>
  );
}

const LASTING = [
  ["Who owns it?", "Is there a named person or team responsible for making it happen?"],
  ["What keeps it going?", "Is there training, funding, a champion or a way of checking it’s still happening?"],
  ["What survives when people move on?", "Is the change written into how things are normally done?"],
];

function WillItLast() {
  return (
    <section className="chapter chapter--night" id="will-it-last" aria-labelledby="last-title">
      <div className="block row book-a">
        <div className="book-a__text">
          <p className="label">Will it last?</p>
          <h2 className="display" id="last-title">Getting it onto the table is only half the job.</h2>
        </div>
        <Drawing name="book" label="One-line drawing: two open hands holding a small tree inside a ring, with cubes rising around it." />
      </div>

      <div className="block last-why">
        <p className="body rv">Many research journeys succeed once, then fade. A policy changes, then quietly changes back. A new way of working disappears when the person leading it moves on.</p>
        <p className="lead rv">KARM treats lasting change as a core part of the method, not an afterthought. It asks three questions:</p>
      </div>

      <div className="block why-loop">
        <div
          className="loop"
          data-art="infinity"
          data-notes={LASTING.map(([q]) => q).join("|")}
          role="img"
          aria-label="Line drawing of an infinity loop, marked at three points: who owns it, what keeps it going, and what survives when people move on."
        />
        <ol className="questions">
          {LASTING.map(([q, text]) => <li key={q} className="rv"><strong>{q}</strong> {text}</li>)}
        </ol>
      </div>

      <div className="block last-close">
        <p className="lead rv">A meal that’s cooked once is a good evening. <span className="hl">A dish that stays on the menu, whoever is in the kitchen, is real impact.</span></p>
        <p className="body rv">KARM also asks how you’ll show that change happened, so that influence is recorded and not just assumed.</p>
      </div>
    </section>
  );
}

const RISKS = [
  ["Low risk", "no weak areas. The journey should progress."],
  ["Medium risk", "one weak area. A targeted fix is needed."],
  ["High risk", "two weak areas. Progress is uncertain."],
  ["Critical risk", "three or more. The journey is likely to stall."],
];

function WeakestLink() {
  return (
    <section className="chapter" id="weakest-link" aria-labelledby="weakest-title">
      <div className="block row engage-a">
        <div className="engage-a__text">
          <p className="label">The weakest link</p>
          <h2 className="display" id="weakest-title">One locked door can stop the whole meal.</h2>
        </div>
        <Drawing name="engage" label="One-line drawing: a seated figure inside a turning gyroscope, resting on a stack of cubes." />
      </div>

      <div className="block weak-text">
        <p className="body rv">Many methods average everything out, so five good scores and one poor one still look like a pass. KARM looks for the <strong>weakest link</strong>.</p>
        <p className="lead rv">Picture a kitchen with a brilliant chef and a lovely recipe, but the door to the dining room is locked. It doesn’t matter how good the food is. Nobody is eating it.</p>
      </div>

      <div className="block weak-plates">
        <ul className="plates" aria-label="Six plates: five full, one empty, marked Start here.">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <li key={i} className={i === 4 ? "plate plate--empty rv" : "plate rv"}>
              {i === 4 && <span className="plate__note">Start here</span>}
            </li>
          ))}
        </ul>
        <p className="body rv">KARM rates each area as strong, plausible or weak, and counts the weak ones to show how likely your journey is to stall:</p>
        <ol className="risks">
          {RISKS.map(([level, text], i) => (
            <li key={level} className="rv" style={{ "--level": i + 1 }}><span className="risks__dial" aria-hidden="true" /><strong>{level}:</strong> {text}</li>
          ))}
        </ol>
      </div>

      <div className="block weak-close">
        <p className="lead rv">That’s why KARM names your main bottleneck. <span className="hl">Fixing the one thing that matters is more useful than worrying about everything.</span></p>
        <p className="body small rv">KARM draws on existing research on how knowledge moves into use, and we plan to share how it performs as it is tested.</p>
      </div>
    </section>
  );
}

const HOW = [
  ["We look.", <>We start with a plain question: <em>who needs to do what differently because of this research?</em> Then we go through your journey using the questions above, scoring only what’s actually there, not hopes or plans.</>],
  ["We name.", "We point to the main thing holding it back and give an honest sense of the risk."],
  ["We suggest.", <>We give practical next steps with a timeframe, like <em>“find three champions in the next six months,”</em> not <em>“do more engagement.”</em></>],
];

function HowItWorks() {
  return (
    <section className="chapter" id="how-it-works" aria-labelledby="how-title">
      <div className="block row about-a">
        <div className="about-a__text">
          <p className="label">How it works</p>
          <h2 className="display" id="how-title">Look. Name. Suggest.</h2>
        </div>
        <Drawing name="about" label="One-line drawing: a figure standing on a ring that circles a globe." />
      </div>

      <div className="block how-steps">
        <ol className="items">
          {HOW.map(([title, text]) => <li key={title} className="rv"><strong>{title}</strong>{text}</li>)}
        </ol>
      </div>

      <div className="block how-notes">
        <p className="body rv">KARM works alongside the methods you may already use, like theories of change or impact case studies. It adds the one thing they usually leave out: a look ahead at where the journey is likely to stall.</p>
        <p className="body small rv">KARM builds on Cash and colleagues (2002) and other work on how knowledge moves into use. It has been tested on published research across five policy areas, and an external expert review is planned.</p>
      </div>
    </section>
  );
}

function Next() {
  return (
    <section className="chapter" id="next" aria-labelledby="next-title">
      <div className="block row about-me">
        <div className="portrait" data-art="arch">
          <img src={portrait} alt="Painted portrait of Meenakshi Bharti" width="664" height="720" />
        </div>
        <div className="about-me__text">
          <h2 className="display" id="next-title">Curious how this could help you?</h2>
          <p className="lead rv">Now you know how KARM thinks. Next, see what it could look like for your own work.</p>
          <div className="actions rv">
            <Button href="/practice" arrow>See how KARM can help you</Button>
          </div>
        </div>
      </div>

      <div className="block row finale">
        <Drawing name="logo" reverse className="finale__art" />
        <footer className="foot">
          <span className="foot__name">KARM Practice</span>
          <p>{TAGLINE}.</p>
          <p><a href="#privacy">Privacy notice</a> · <a href="#intro">Back to the start</a></p>
          <p className="foot__legal">© 2026 Meenakshi Bharti</p>
        </footer>
      </div>
    </section>
  );
}
