import Button from "../components/Button.jsx";
import Drawing from "../components/Drawing.jsx";
import Icon from "../components/Icon.jsx";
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
        <Drawing name="road" className="home__art" label="One-line drawing: a winding path from a kitchen to a dining table, with a few small signposts along the way." />
        <div className="home__text">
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
        <p className="label">What is KARM?</p>
        <h2 className="display" id="check-up-title">A check-up for your research journey.</h2>
        <p className="lead rv">Most research has a plan for the cooking: the question, the method, the report. Far fewer have a plan for getting the dish to the table, and keeping it there.</p>
      </div>

      <div className="block why-b">
        <p className="body rv">KARM, short for <strong>Knowledge Adoption and Research Mobilisation</strong>, is a method for spotting where that journey is likely to get stuck, and what may help most.</p>
      </div>

      <div className="block why-quote">
        <blockquote className="asks">
          <p className="asks__them rv"><span className="asks__who">Most approaches ask,</span> <span className="asks__q">“What impact happened?”</span></p>
          <p className="asks__karm rv"><span className="asks__who">KARM asks,</span> <span className="asks__q">“Where might this journey stall, and what should we do about it?”</span></p>
        </blockquote>
        <div className="underline" data-art="underline" />
      </div>

      <div className="block why-outro">
        <p className="lead rv">It’s like checking the road before a long drive, rather than counting the miles afterwards. KARM checks how ready your research is to make an impact. <span className="hl">It doesn’t measure the impact itself.</span></p>
      </div>
    </section>
  );
}

/** The five steps on one path, an icon each, and the step most methods skip marked. */
const STEPS = [
  { icon: "pot", step: "Make it", daily: "Cook it" },
  { icon: "bowl", step: "Share it", daily: "Serve it" },
  { icon: "menu", step: "Decide", daily: "Choose it" },
  { icon: "spoon", step: "Use it", daily: "Taste it" },
  { icon: "loop", step: "Keep it", daily: "Order again", skipped: true },
];

function Journey() {
  return (
    <section className="chapter" id="journey" aria-labelledby="journey-title">
      <div className="block story-intro">
        <h2 className="display" id="journey-title">The journey KARM looks at</h2>
        <p className="lead rv">Most of us plan for the first step. KARM looks at all five, right through to the last.</p>
        <p className="body rv">We’ve simplified the journey into five steps here. The full method has eight stages, from Discovery to Durability.</p>
      </div>

      <div className="block steps-path">
        <ol className="path" data-art="rings" data-items=".path__icon">
          {STEPS.map(({ icon, step, daily, skipped }, i) => (
            <li key={step} className={skipped ? "path__step path__step--skipped" : "path__step"}>
              <span className="path__mark"><Icon name={icon} className="path__icon" /></span>
              <div className="path__text rv">
                <p className="step__num">Step {i + 1}</p>
                <h3 className="display beat__title">{step}</h3>
                <p className="sub step__daily">{daily}</p>
                {skipped && <p className="step__flag"><span className="hl">The step most methods skip.</span></p>}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="block beat-end">
        <p className="lead rv">A dish can be tasted once and forgotten. <strong>Real impact is when it stays on the menu.</strong></p>
      </div>
    </section>
  );
}

const READY = [
  ["Credibility", "Is the evidence sound?", "Is the recipe reliable?", "book"],
  ["Salience", "Does it help a real decision, at the right time?", "Is it what people are hungry for tonight?", "clock"],
];
const TRAVEL = [
  ["Legitimacy", "Was the process fair and inclusive?", "Were the right people at the table?", "chair"],
  ["Trust", "Do people trust who is sharing it?", "Do the diners trust the cook?", "handshake"],
  ["Co-creation", "Did the people who’d use it help shape it?", "Did the diners help plan the menu?", "speech"],
  ["Network reach", "Can it reach people who can act on it?", "Is there a door from the kitchen to the dining room?", "door"],
];

const Things = ({ list }) => (
  <ul className="offers things">
    {list.map(([name, question, daily, icon]) => (
      <li key={name} className="rv"><Icon name={icon} /><strong>{name}</strong>{question}<em>{daily}</em></li>
    ))}
  </ul>
);

function SixThings() {
  return (
    <section className="chapter" id="six-things" aria-labelledby="six-title">
      <div className="block banner">
        <p className="label">Six things that help research travel</p>
        <h2 className="display" id="six-title">What helps a dish reach the table?</h2>
        <p className="lead">KARM looks at six things. Think of them as six questions a good host would ask.</p>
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
      <div className="block book-a">
        <p className="label">Will it last?</p>
        <h2 className="display" id="last-title">Getting it onto the table is only half the job.</h2>
        <figure className="handover">
          <Drawing name="handover" label="One-line drawing: a covered dish passing from one chef’s hands to another’s." />
          <figcaption className="written"><Icon name="book" /><span>Written down.</span></figcaption>
        </figure>
      </div>

      <div className="block last-why">
        <p className="body rv">Many research journeys succeed once, then fade. A policy changes, then quietly changes back. A new way of working disappears when the person leading it moves on.</p>
        <p className="lead rv">KARM treats lasting change as a core part of the method, not an afterthought. It asks three questions:</p>
      </div>

      <div className="block why-loop">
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
      <div className="block engage-a">
        <p className="label">The weakest link</p>
        <h2 className="display" id="weakest-title">One locked door can stop the whole meal.</h2>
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

const HOW_ICONS = ["magnifier", "pin", "signpost"];

function HowItWorks() {
  return (
    <section className="chapter" id="how-it-works" aria-labelledby="how-title">
      <div className="block about-a">
        <p className="label">How it works</p>
        <h2 className="display" id="how-title">Look. Name. Suggest.</h2>
      </div>

      <div className="block how-steps">
        <ol className="items" data-art="rings" data-items=".items__icon">
          {HOW.map(([title, text], i) => (
            <li key={title}>
              <span className="items__mark"><Icon name={HOW_ICONS[i]} className="items__icon" /></span>
              <div className="rv"><strong>{title}</strong>{text}</div>
            </li>
          ))}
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
      <div className="block about-me">
        <h2 className="display" id="next-title">Curious how this could help you?</h2>
        <p className="lead rv">Now you know how KARM thinks. Next, see what it could look like for your own work.</p>
        <div className="actions rv">
          <Button href="/practice" arrow>See how KARM can help you</Button>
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
