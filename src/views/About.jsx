import Scene from "../components/Scene.jsx";
import portrait from "../assets/portrait.webp";
import { MEDIA } from "../scenes.js";
import { Closing, Hero, Section, StaticPage } from "./parts.jsx";

const ROLES = [
  { when: "2025 to now", where: "KARM Practice", text: "Founder. I designed the KARM journey and six-mechanism model, and tested them on published research across five areas: higher education, health, technology, climate and media." },
  { when: "2024 to 2025", where: "CIVICA, LSE Library", text: "I turned UK and EU open-research policy into clear briefings and training, used by more than 100 researchers and staff across ten partner institutions." },
  { when: "2024", where: "Centre for Philosophy of Natural and Social Science, LSE", text: "Knowledge Exchange Officer. I led a website rebuild that lifted research visibility and stakeholder engagement by 40% over seven months, and won and delivered a £5,000 research-culture grant." },
  { when: "2020", where: "Canfem", text: "I ran a month-long public awareness campaign across six events, reaching more than 1,200 people." },
];

/** Meenakshi's own portrait inside the hand-made paper frame (the portrait is never generated). */
function FramedPortrait() {
  return (
    <figure className="framed">
      <img className="framed__frame" src={`${MEDIA}karm-about-portrait-frame.webp`} alt="" aria-hidden="true" width="1000" height="1250" />
      <img className="framed__photo" src={portrait} alt="Painted portrait of Meenakshi Bharti, founder of KARM Practice, smiling, framed by a paper border" width="664" height="720" />
    </figure>
  );
}

/** About: who is behind this. */
export default function About() {
  return (
    <StaticPage>
      <Hero eyebrow="About" title="Meet the person helping your research journey."
        sub="KARM Practice began with one stubborn question: why does good research so often go unused?"
        art={<FramedPortrait />} />

      <Section id="who" tone="card" label="Who is behind this" title="Hello, I’m Meenakshi, Founder of KARM Practice.">
        <div className="prose">
          <p className="lead rv">I’m Meenakshi Bharti, and I created the KARM (<strong>K</strong>nowledge <strong>A</strong>doption &amp; <strong>R</strong>esearch <strong>M</strong>obilisation) methodology. I trained in International Relations at the London School of Economics, and I work in knowledge mobilisation, which means helping research get out of the report and into the hands of people who can use it.</p>
          <p className="lead rv">I like making complicated things simple. I’ve learned that research impact is best talked about over a cup of tea, not in a wall of jargon.</p>
        </div>
      </Section>

      <Section id="why" label="Why I built this" title="I kept seeing great dishes go uneaten.">
        <Scene scene="aboutDishes" className="why__scene rv" />
        <div className="prose prose--two">
          <p className="body rv">At LSE, my job was to turn research into things people could actually use: briefings, training, websites and campaigns. I also kept track of what happened next. <strong>That’s the part most people skip.</strong></p>
          <p className="body rv">Some work travelled far. Other work, just as good, went nowhere. And it was rarely about quality. The evidence was strong and the need was real. But the right people never saw it, it arrived too late, or nobody had asked them what they needed.</p>
          <p className="body rv">Most of the tools I came across looked back at what impact had happened. I wanted one that could help earlier, while there was still time to change the story. That question became KARM.</p>
          <p className="body rv">It matters because research takes years of work and a lot of public and private money. When it has material constraints, better services, smarter policies and real improvements in people’s lives wait longer than they need to. Many of those obstacles can be seen coming. <strong>KARM is my way of making them visible early, in plain language, so people can act while it still counts.</strong></p>
        </div>
      </Section>

      <Section id="worked" tone="night" label="Where I’ve worked" title="A few of the journeys leading to KARM.">
        <ol className="timeline">
          {ROLES.map(({ when, where, text }) => (
            <li key={where} className="rv">
              <p className="timeline__when">{when}</p>
              <h3>{where}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p className="note rv">KARM builds on Cash and colleagues (2002) and other work on how knowledge moves into use. It has been tested on published research across five policy areas, and an external expert review is planned. I’ll share what I learn along the way, including what doesn’t work.</p>
      </Section>

      <Section id="name" label="About the name" title="Why “KARM”?">
        <div className="name">
          <div className="name__mark wash wash--buttercream" aria-hidden="true">
            <span className="name__deva" lang="sa">कर्म</span>
            <svg viewBox="0 0 120 40"><path d="M4 30c18 0 20-20 40-20s22 20 42 20 18-14 30-14" /><circle cx="4" cy="30" r="3.5" /><circle className="end" cx="116" cy="16" r="3.5" /></svg>
            <span className="name__latin">KARM</span>
          </div>
          <div className="prose">
            <p className="lead rv">KARM stands for <strong>Knowledge Adoption and Research Mobilisation</strong>. The name also echoes an old word.</p>
            <p className="body rv">In Sanskrit, <em>karma</em> (<span lang="sa">कर्म</span>) comes from the root <em>kṛ</em> (<span lang="sa">कृ</span>), meaning “to do”, “to act” or “to make”. At its simplest, it means action: the doing that turns an intention into something real.</p>
            <p className="body rv">That’s the heart of this work. Knowledge on its own is a recipe on a page. It becomes something that matters when people act on it, adopt it and keep it going.</p>
          </div>
        </div>
      </Section>

      <Closing title="Let’s talk about your research journey."
        text="If you’re curious about where your research could go next, I’d love to hear about it. No preparation needed." />
    </StaticPage>
  );
}
