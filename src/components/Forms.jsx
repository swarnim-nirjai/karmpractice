import { useState } from "react";
import { EMAIL } from "../site.js";
import Button from "./Button.jsx";
import "./Forms.css";

/**
 * Checks a form; once it is complete, `compose` writes it out as an email ({ subject, body })
 * and the form offers ways to send it. Nothing goes through the site: the visitor presses Send.
 */
function useDraft(compose) {
  const [draft, setDraft] = useState(null);
  const onSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setDraft(compose(new FormData(form)));
  };
  return [draft, onSubmit];
}

const field = (data, name) => (data.get(name) || "").trim();
const BLANK = "Not given";

/** A first hello written out as an email, laid out like the form. */
function composeHello(data) {
  const name = field(data, "name");
  const body = [
    "Tell me a little about your research journey", "",
    `Your name: ${name}`,
    `Your organisation: ${field(data, "organisation") || BLANK}`,
    `Your email: ${field(data, "email")}`, "",
    "One line on your research:", field(data, "research"),
  ].join("\n");
  return { subject: `A conversation about my research, from ${name}`, body };
}

/** The sign-up for new stories, written out as an email. */
function composeSignup(data) {
  const body = [
    "Get new stories by email", "",
    "Please send me new KARM Practice stories by email when they go up.", "",
    `Your email: ${field(data, "email")}`,
    "I agree to receive these emails, as described in the privacy notice: Yes",
  ].join("\n");
  return { subject: "Please send me new KARM Practice stories", body };
}

/**
 * Ways to send the written email from wherever the visitor reads their mail: Gmail or Outlook
 * on the web, a mail app on the device, or copied to paste anywhere.
 */
function SendOptions({ subject, body }) {
  const [note, setNote] = useState("");
  const to = encodeURIComponent(EMAIL), su = encodeURIComponent(subject), text = encodeURIComponent(body);
  const whole = `To: ${EMAIL}\nSubject: ${subject}\n\n${body}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(whole);
      setNote(`Copied. Paste it into a new email to ${EMAIL}.`);
    } catch {
      setNote("select"); // no clipboard here: show the text to copy by hand
    }
  };
  return (
    <div className="send">
      <div className="actions">
        <Button href={`https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${text}`} variant="line" target="_blank" rel="noopener">Gmail</Button>
        <Button href={`https://outlook.office.com/mail/deeplink/compose?to=${to}&subject=${su}&body=${text}`} variant="line" target="_blank" rel="noopener">Outlook on the web</Button>
        <Button href={`mailto:${EMAIL}?subject=${su}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`} variant="line">Mail app</Button>
        <Button type="button" variant="line" onClick={copy}>Copy the email</Button>
      </div>
      {note === "select" ? (
        <textarea className="send__text" readOnly value={whole} aria-label="Your email, to copy" onFocus={(e) => e.target.select()} />
      ) : note ? (
        <p className="status" role="status">{note}</p>
      ) : null}
    </div>
  );
}

/** What a form shows once its email is written: a word on what to do, and the ways to send it. */
function Draft({ draft, what }) {
  return (
    <>
      <p className="status" role="status">{draft ? `Your ${what} is written. Open it where you read your email, check it, and press Send.` : ""}</p>
      {draft && <SendOptions subject={draft.subject} body={draft.body} />}
    </>
  );
}

const PrivacyLink = () => <a href="#privacy">privacy notice</a>;

/** A short hello: who you are, and one line on your research. */
export function HelloForm() {
  const [draft, onSubmit] = useDraft(composeHello);
  return (
    <form className="form form--hello" noValidate onSubmit={onSubmit}>
      <div className="field"><label htmlFor="h-name">Your name</label><input id="h-name" name="name" autoComplete="name" required /></div>
      <div className="field"><label htmlFor="h-org">Your organisation <span className="opt">(optional)</span></label><input id="h-org" name="organisation" autoComplete="organization" /></div>
      <div className="field"><label htmlFor="h-email">Your email</label><input id="h-email" name="email" type="email" autoComplete="email" required /></div>
      <div className="field field--wide"><label htmlFor="h-research">One line on your research</label><textarea id="h-research" name="research" required /></div>
      <div className="field--wide">
        <Button type="submit" arrow>Send my hello</Button>
        <Draft draft={draft} what="note" />
      </div>
    </form>
  );
}

/** New stories by email, when they go up. */
export function SignupForm() {
  const [draft, onSubmit] = useDraft(composeSignup);
  return (
    <form className="form form--signup" noValidate onSubmit={onSubmit}>
      <div className="field"><label htmlFor="s-email">Your email</label><input id="s-email" name="email" type="email" autoComplete="email" required /></div>
      <label className="consent"><input type="checkbox" name="consent" required /> <span>I agree to receive these emails, as described in the <PrivacyLink />.</span></label>
      <div>
        <Button type="submit">Get new stories by email</Button>
        <Draft draft={draft} what="sign-up" />
      </div>
    </form>
  );
}
