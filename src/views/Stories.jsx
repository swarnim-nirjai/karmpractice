import Button from "../components/Button.jsx";
import Scene from "../components/Scene.jsx";
import { STORIES } from "../scenes.js";
import { Closing, Section, StaticPage, StoryThumbs } from "./parts.jsx";

/** Each story: what happened, the question KARM would ask, and where to read more. */
const TOLD = {
  "before-the-journey": {
    title: "When a good idea needs a clearer direction.",
    text: [
      "Imagine a university research team developing a new approach to improving educational outcomes.",
      "The research idea is promising, but some questions remain.",
      "Who might use the findings? What decisions could they influence? And who should be involved from the beginning?",
    ],
    question: "What needs to be considered now to give this research a better pathway towards use?",
    after: "Sometimes, the most useful time to think about impact is before the research even begins.",
    button: ["Explore KARM", "/karm"],
  },
  "journey-slows": {
    title: "Strong evidence. An uncertain path.",
    text: [
      "Imagine researchers studying alternatives to crop-residue burning in Punjab.",
      "Their findings are credible and relevant. Yet moving that knowledge into everyday agricultural practice involves farmers, government departments, extension workers and many other actors.",
      "The research alone cannot make those decisions happen.",
    ],
    question: "Which relationships, decisions or conditions need attention to help this research move forward?",
    after: "Sometimes, the next step isn’t more research. It’s understanding what the journey needs.",
    button: ["See How KARM Can Help", "/practice"],
  },
  "research-finds-its-way": {
    title: "From a promising idea to lasting change.",
    text: [
      "Imagine a university research team develops a new approach to improving community mental health support.",
      "The research leads to a programme that local organisations begin using. Over time, it becomes part of their everyday services, reaching more people and continuing beyond the original project.",
      "It’s a promising journey. But what helped it succeed?",
    ],
    question: "What helped this research move into practice, and what will keep that change going?",
    after: "KARM doesn’t just explore where journeys struggle. It also helps us understand what’s working and what makes change last.",
    button: ["Explore the KARM Method", "/karm"],
  },
};

/** Stories: examples and thinking. */
export default function Stories() {
  return (
    <StaticPage>
      <section className="sec hero hero--stories" aria-labelledby="page-title">
        <div className="sec__in">
          <p className="label">Research journeys through the KARM lens</p>
          <h1 className="display" id="page-title">Every research journey has a story.</h1>
          <div className="prose">
            <p className="lead rv">Some are just beginning. Others take unexpected turns. And some find their way into the world, creating change that continues long after the original research ends.</p>
            <p className="body rv">At KARM Practice, we’re interested in what happens along the way.</p>
            <p className="body rv"><strong>What helps research move forward? Where does it get stuck? And what helps change last?</strong></p>
            <p className="body rv">Here are a few journeys that bring those questions to life.</p>
          </div>
        </div>
        <Scene scene="storiesPanorama" eager className="panorama" />
        <nav className="sec__in" aria-label="The stories on this page">
          <StoryThumbs className="thumbs--nav" />
        </nav>
        <div className="hills" aria-hidden="true" />
      </section>

      {STORIES.map(({ id, stage, scene }, i) => {
        const { title, text, question, after, button: [label, href] } = TOLD[id];
        return (
          <Section key={id} id={id} tone={i % 2 ? undefined : "card"} label={stage} title={title}>
            <div className={`story${i % 2 ? " story--flip" : ""}`}>
              <div className="story__text">
                {text.map((line) => <p key={line} className="body rv">{line}</p>)}
                <div className="karm-q rv">
                  <p className="karm-q__label">The KARM question</p>
                  <p className="karm-q__q"><em>“{question}”</em></p>
                </div>
                <p className="body rv">{after}</p>
                <div className="actions rv"><Button href={href} variant="line" arrow>{label}</Button></div>
              </div>
              <Scene scene={scene} className="story__scene rv" />
            </div>
          </Section>
        );
      })}

      <Section id="always-more" tone="night" label="Every journey teaches us something" title="There’s always more to understand.">
        <div className="prose">
          <p className="lead rv">These stories show different moments in the journey from research to real-world use.</p>
          <p className="body rv">Some questions are best asked early. Others become clearer as research progresses. And some only emerge after adoption.</p>
          <p className="body rv">KARM helps researchers and organisations explore those questions and decide what might be useful next.</p>
        </div>
      </Section>

      <Closing title="Where is your research journey today?" />
    </StaticPage>
  );
}
