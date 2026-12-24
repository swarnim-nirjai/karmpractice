import Button from "../components/Button.jsx";
import Drawing from "../components/Drawing.jsx";
import Icon from "../components/Icon.jsx";
import Scene, { SceneTurn } from "../components/Scene.jsx";
import { LEGAL } from "../router.js";
import { COPYRIGHT, TAGLINE, TRADE_MARK } from "../site.js";
import "./Karm.css";

/**
 * The KARM page: the method, read downwards, with the one line drawing its way through it.
 * Every place the line draws is marked with data-art (see src/engine); the rest is text.
 */
export default function Karm() {
  return (
    <>
      <Intro />
      <WhatIsKarm />
      <Journey />
      <WhatHelps />
      <Attention />
      <AfterAdoption />
      <HowItWorks />
      <Today />
      <Next />
    </>
  );
}

function Intro() {
  return (
    <section className="chapter" id="intro" aria-labelledby="karm-title">
      <div className="block home">
        <Scene scene="karmIntro" eager art="frame" className="home__film" film="karm-intro-book" once />
        <div className="home__text">
          <h1 className="display" id="karm-title">The Method Behind KARM Practice</h1>
          <p className="sub home__sub">Where does your research journey go from here?</p>
          <p className="lead rv">Good research deserves more than a place on a shelf.</p>
          <p className="body rv">But getting research into policy, practice or everyday use isn’t always straightforward. There are people to reach, decisions to influence, relationships to build and changes to sustain.</p>
          <p className="body rv">Sometimes the journey moves smoothly. Sometimes it slows down. And sometimes it’s difficult to see why.</p>
          <p className="lead rv"><strong>KARM helps you understand that journey, from the first idea to lasting change.</strong></p>
        </div>
        <div className="home__points" data-art="points" data-notes="getting ready|finding the way|making change last" />
      </div>
    </section>
  );
}

/** The five questions KARM asks, a ring of the line round each icon. */
const ASK = [
  ["pin", "Where are we now?"],
  ["route", "Where are we trying to get to?"],
  ["handshake", "What’s helping us move forward?"],
  ["door", "What might get in the way?"],
  ["signpost", "What should we do next?"],
];

function WhatIsKarm() {
  return (
    <section className="chapter" id="what-is-karm" aria-labelledby="check-up-title">
      <div className="block why-a">
        <p className="label">What is KARM?</p>
        <h2 className="display" id="check-up-title">A check-up for your research journey.</h2>
        <p className="lead rv">KARM stands for <strong>K</strong>nowledge <strong>A</strong>doption and <strong>R</strong>esearch <strong>M</strong>obilisation.</p>
        <p className="body rv">It is a Research Impact Journey Diagnostic Method developed to help researchers and organisations understand how knowledge moves towards real-world use, where progress might become difficult, and what could help.</p>
      </div>

      <div className="block why-b">
        <p className="lead rv">Think of it like planning a journey.</p>
        <p className="body rv">You might know where you want to go, but that doesn’t mean you know what the road ahead looks like.</p>
        <p className="body rv">KARM helps you step back and ask:</p>
      </div>

      <div className="block asks-path">
        <ol className="path path--asks wash wash--mint" data-art="rings" data-items=".path__icon">
          {ASK.map(([icon, question]) => (
            <li key={question} className="path__step">
              <span className="path__mark"><Icon name={icon} className="path__icon" /></span>
              <p className="path__ask rv">{question}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="block why-quote">
        <p className="asks__who">The idea is simple:</p>
        <p className="asks__q rv">Understand the journey while there’s still time to shape it.</p>
        <div className="underline" data-art="underline" />
      </div>

      <div className="block why-outro">
        <p className="lead rv">KARM doesn’t measure impact itself. <span className="hl">It helps us understand the conditions that can support or constrain the journey towards impact.</span></p>
      </div>
    </section>
  );
}

/** Before, during and beyond: the three parts of the journey KARM looks at. */
const STAGES = [
  {
    icon: "seedling", when: "Before", name: "Getting ready", question: "Where could this research go?",
    text: ["Even before a project begins, it’s worth thinking about who might use the findings, why they might matter and what could help them reach the right people."],
  },
  {
    icon: "route", when: "During", name: "Finding the way", question: "Is the research moving towards use?",
    text: ["As the work develops, relationships, timing, opportunities and decisions begin to shape its direction. KARM helps explore what’s working and where the journey might need attention."],
  },
  {
    icon: "loop", when: "Beyond", name: "Making change last", question: "What happens after someone starts using the research?",
    text: ["A new policy, programme or way of working may be adopted, but will it continue?", "KARM looks beyond initial uptake to consider what helps change become part of everyday practice."],
  },
];

function Journey() {
  return (
    <section className="chapter" id="journey" aria-labelledby="journey-title">
      <div className="block story-intro">
        <p className="label">The research journey</p>
        <h2 className="display" id="journey-title">From a good idea to something that lasts.</h2>
        <p className="lead rv">Research doesn’t suddenly become useful when a report is published or a project ends.</p>
        <p className="body rv">It moves through different stages, involving different people, decisions and opportunities.</p>
        <p className="lead rv"><strong>KARM looks at the journey as a whole</strong></p>
      </div>

      <div className="block steps-path">
        <ol className="path path--stages wash wash--buttercream" data-art="rings" data-items=".path__icon">
          {STAGES.map(({ icon, when, name, question, text }) => (
            <li key={when} className="path__step">
              <span className="path__mark"><Icon name={icon} className="path__icon" /></span>
              <div className="path__text rv">
                <p className="step__num">{when}</p>
                <h3 className="display beat__title">{name}</h3>
                <p className="path__question">{question}</p>
                {text.map((line) => <p key={line} className="path__body">{line}</p>)}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="block beat-end">
        <p className="lead rv">Because getting somewhere matters. <span className="hl">But so does staying there.</span></p>
      </div>
    </section>
  );
}

/** What matters, and the question KARM asks about it. */
const CONDITIONS = [
  ["Credibility", "Is the research trustworthy?", "book"],
  ["Relevance", "Does it address something people need or care about?", "clock"],
  ["Legitimacy", "Have different perspectives been considered fairly?", "chair"],
  ["Trust", "Are the relationships there to support its use?", "handshake"],
  ["Involvement", "Have the people who might use the research helped shape the journey?", "speech"],
  ["Connections", "Can the research reach people who are able to act on it?", "person"],
];

function WhatHelps() {
  return (
    <section className="chapter" id="what-helps" aria-labelledby="helps-title">
      <div className="block banner">
        <p className="label">What helps research move forward?</p>
        <h2 className="display" id="helps-title">Good evidence is important. But it doesn’t travel alone.</h2>
        <p className="lead"><strong>Research can be excellent and still struggle to reach the people who could use it.</strong></p>
      </div>

      <div className="block helps-why">
        <p className="body rv">That’s because moving knowledge into action involves more than producing strong findings.</p>
        <p className="body rv">KARM considers several connected questions.</p>
      </div>

      <div className="block six">
        <ul className="offers offers--six" aria-label="What matters, and the question KARM asks">
          {CONDITIONS.map(([name, question, icon]) => (
            <li key={name} className="rv"><Icon name={icon} /><strong>{name}</strong>{question}</li>
          ))}
        </ul>
        <p className="body small rv">KARM builds on Cash and colleagues (2002) and other work on how knowledge moves into use. It has been tested on published research across five policy areas, and an external expert review is planned.</p>
      </div>

      <div className="block six-close">
        <p className="lead rv">These conditions don’t work in isolation.</p>
        <p className="body rv">A project may have excellent evidence but limited access to decision-makers. Another may have strong relationships but need a clearer understanding of what its intended users need.</p>
        <p className="body rv">And sometimes, the conditions are already in place.</p>
        <p className="lead rv"><strong>KARM helps bring these different paths of the journey into view.</strong></p>
      </div>
    </section>
  );
}

function Attention() {
  return (
    <section className="chapter" id="attention" aria-labelledby="attention-title">
      <div className="block engage-a">
        <p className="label">Where might the journey need attention?</p>
        <h2 className="display" id="attention-title">Sometimes, one small obstacle makes a big difference.</h2>
      </div>

      <div className="block story-text">
        <p className="lead rv">Imagine you’ve prepared a wonderful meal.</p>
        <p className="body rv">The ingredients are good, everything is ready, and you’ve invited the right people.</p>
        <p className="lead rv">But the door to the dining room is locked.</p>
        <p className="body rv">Making another dish won’t solve the problem.</p>
      </div>

      <div className="block door">
        <SceneTurn first="doorClosed" second="doorOpen" turnAt="#door-turn" art="frame" className="door__scene" />
      </div>

      <div className="block story-text">
        <p className="lead rv">Research journeys can be a little like that.</p>
        <p className="body rv">Sometimes the evidence is strong, but an important relationship is missing. Sometimes people are interested, but nobody has responsibility for taking the next step.</p>
        <p className="lead rv" id="door-turn"><span className="hl">KARM helps identify the conditions that may be affecting progress.</span></p>
        <p className="body rv">It also recognises that not knowing something isn’t the same as something being wrong.</p>
        <p className="body rv">Where the evidence is unclear, KARM helps identify what needs to be understood before drawing conclusions.</p>
      </div>

      <div className="block weak-close">
        <p className="lead rv">The aim isn’t to find problems everywhere. <strong>It’s to understand what matters most and where attention might make a difference.</strong></p>
      </div>
    </section>
  );
}

function AfterAdoption() {
  return (
    <section className="chapter chapter--night" id="after-adoption" aria-labelledby="last-title">
      <div className="block book-a">
        <p className="label">What happens after adoption?</p>
        <h2 className="display" id="last-title">Getting there is only part of the journey.</h2>
      </div>

      <div className="block last-why">
        <p className="lead rv">Imagine a new approach is introduced in a school, hospital or government department.</p>
        <p className="body rv">People begin using it. The early results are promising.</p>
        <p className="lead rv">Then the project ends.</p>
        <p className="body rv">What happens next?</p>
        <p className="body rv">Does the change become part of how things are normally done?</p>
        <p className="body rv">Or does it gradually disappear?</p>
      </div>

      <div className="block why-loop">
        <p className="body rv">KARM considers these questions because lasting change needs more than a successful beginning.</p>
        <figure className="handover">
          <Drawing name="handover" label="One-line drawing: a covered dish passing from one pair of hands to another." />
          <figcaption className="written"><Icon name="book" /><span>Written down.</span></figcaption>
        </figure>
        <p className="body rv">It also looks at how organisations can recognise and document what changes along the way, rather than simply assuming that use has led to impact.</p>
      </div>

      <div className="block last-close">
        <p className="lead rv">A journey doesn’t end when research is adopted. <span className="hl">What happens afterwards matters too.</span></p>
      </div>
    </section>
  );
}

const HOW = [
  ["magnifier", "We explore", "We begin by understanding the research, its intended users and the change it hopes to support."],
  ["route", "We make sense of the journey", "We examine what’s helping, what may be getting in the way and what still needs to be understood."],
  ["signpost", "We look ahead", "We identify practical next steps, considering what needs to happen and who may be able to help."],
];

function HowItWorks() {
  return (
    <section className="chapter" id="how-it-works" aria-labelledby="how-title">
      <div className="block about-a">
        <p className="label">How does KARM work?</p>
        <h2 className="display" id="how-title">Look at the journey. Understand what matters. Find a way forward.</h2>
        <p className="body rv">KARM brings together evidence, context and practical questions to help researchers and organisations understand their research journeys.</p>
        <p className="body rv">In practice, this means three things.</p>
      </div>

      <div className="block how-steps">
        <ol className="items wash wash--blue" data-art="rings" data-items=".items__icon">
          {HOW.map(([icon, title, text]) => (
            <li key={title}>
              <span className="items__mark"><Icon name={icon} className="items__icon" /></span>
              <div className="rv"><strong>{title}</strong>{text}</div>
            </li>
          ))}
        </ol>
      </div>

      <div className="block how-notes">
        <p className="body rv">The result is a clearer understanding of the journey and a more informed way forward.</p>
        <p className="lead rv">Not another complicated framework to manage. <span className="hl">Just a more thoughtful way to understand what your research needs next.</span></p>
      </div>
    </section>
  );
}

function Today() {
  return (
    <section className="chapter" id="today" aria-labelledby="today-title">
      <div className="block today">
        <p className="label">Where KARM stands today</p>
        <h2 className="display" id="today-title">A method that’s continuing to grow.</h2>
        <p className="body rv">KARM has been developed through research, practical experience and questions drawn from the wider fields of knowledge mobilisation, research impact and evidence use.</p>
        <p className="lead rv">It is an emerging methodology.</p>
        <p className="body rv">Its ideas and applications are continuing to be explored through illustrative cases, practitioner conversations and a developing programme of testing and validation.</p>
      </div>
    </section>
  );
}

function Next() {
  return (
    <section className="chapter" id="next" aria-labelledby="next-title">
      <div className="block about-me">
        <h2 className="display" id="next-title">Every research journey is different.</h2>
        <p className="lead rv">Some are just beginning.</p>
        <p className="lead rv">Some are finding their way.</p>
        <p className="lead rv">Others have already reached people and places where they’re making a difference.</p>
        <p className="body rv">Wherever your research is on that journey, there may be something worth understanding, strengthening or exploring further.</p>
      </div>

      <div className="block road">
        <Scene scene="karmClosing" art="frame" className="road__scene" />
      </div>

      <div className="block next-go">
        <p className="sub rv">Curious what KARM could help you see?</p>
        <p className="lead rv">Let’s start with a conversation.</p>
        <div className="actions rv">
          <Button href="/practice" arrow>See How KARM Can Help You</Button>
          <Button href="/stories" variant="line">Explore Research Journeys</Button>
        </div>
      </div>

      <div className="block row finale">
        <Drawing name="logo" reverse className="finale__art" />
        <footer className="foot">
          <span className="foot__name">KARM Practice</span>
          <p>{TAGLINE}.</p>
          <p>{LEGAL.map(({ path, label }) => <span key={path}><a href={path}>{label}</a> · </span>)}<a href="#intro">Back to the start</a></p>
          <p className="foot__legal">{COPYRIGHT} {TRADE_MARK}</p>
        </footer>
      </div>
    </section>
  );
}
