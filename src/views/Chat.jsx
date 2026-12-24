import Button from "../components/Button.jsx";
import Icon from "../components/Icon.jsx";
import PlaneScene from "../components/PlaneScene.jsx";
import { LINKEDIN, messageHref } from "../site.js";
import { EmailLink, Hero, StaticPage } from "./parts.jsx";

/** Practice's buttons lead here; the message's subject says which way of working the visitor chose. */
const STARTS = { explore: "Start Exploring", diagnose: "Start Diagnostic", strengthen: "Start Strengthening" };

/** Chat: let's talk. */
export default function Chat() {
  const start = STARTS[new URLSearchParams(window.location.search).get("start")];
  return (
    <StaticPage>
      <Hero eyebrow="Chat" title="Let’s Start a Conversation." sub="Every good journey starts somewhere." art={<PlaneScene />}>
        <p className="body rv">Sometimes, it starts with a question.</p>
        <p className="body rv">Maybe you’re developing a research idea, wondering why something isn’t moving forward, or thinking about how to make change last.</p>
        <p className="body rv">Or perhaps you’re simply curious about KARM.</p>
        <p className="lead rv"><strong>Whatever brings you here, I’d love to hear from you.</strong></p>
        <p className="body rv">You don’t need a finished plan or a clearly defined problem. We can start with a conversation and see where it takes us.</p>
      </Hero>

      <section className="sec sec--marigold closing connect" id="connect" aria-labelledby="closing-title">
        <div className="sec__in closing__in">
          <h2 className="display" id="closing-title">Let’s connect.</h2>
          <ul className="connect__ways">
            <li><Icon name="mail" /><div><p className="connect__kind">Email</p><EmailLink /></div></li>
            <li><Icon name="linkedin" /><div><p className="connect__kind">LinkedIn</p><a href={LINKEDIN} target="_blank" rel="noopener">linkedin.com/in/<wbr />meenakshi-b10</a></div></li>
          </ul>
          <div className="actions">
            <Button href={messageHref(start ? `KARM Practice: ${start}` : undefined)} variant="dark" arrow>Send Me a Message</Button>
          </div>
          <p className="closing__foot">No pressure. No complicated forms. Just a conversation.</p>
        </div>
      </section>
    </StaticPage>
  );
}
