import type { Contact } from "../pricing/types";
import { Section } from "./ui";

export function ContactSection({
  contact,
  onChange,
}: {
  contact: Contact;
  onChange: (contact: Contact) => void;
}) {
  function patch(partial: Partial<Contact>) {
    onChange({ ...contact, ...partial });
  }

  return (
    <Section id="contact" step="04" title="How to reach you">
      <p className="hint section-intro">
        This stays in the email the button opens. Nothing is sent until you send that email. Ask for a phone call if you want to talk it through. 
      </p>
      <div className="fields">
        <label>
          Your name
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={contact.name}
            onChange={(event) => patch({ name: event.target.value })}
          />
        </label>
        <label>
          Business name
          <input
            type="text"
            name="organization"
            autoComplete="organization"
            value={contact.business}
            onChange={(event) => patch({ business: event.target.value })}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            value={contact.email}
            onChange={(event) => patch({ email: event.target.value })}
          />
        </label>
        <label>
          Phone, if you want a call
          <input
            type="tel"
            name="tel"
            autoComplete="tel"
            inputMode="tel"
            value={contact.phone}
            onChange={(event) => patch({ phone: event.target.value })}
          />
        </label>
        <label className="wide">
          Current website
          <input
            type="url"
            name="url"
            inputMode="url"
            placeholder="https://"
            value={contact.website}
            disabled={contact.noWebsite}
            onChange={(event) => patch({ website: event.target.value })}
          />
        </label>
        <label className="check wide">
          <input
            type="checkbox"
            checked={contact.noWebsite}
            onChange={(event) => patch({ noWebsite: event.target.checked, website: event.target.checked ? "" : contact.website })}
          />
          <span>
            <span className="choice-label">No website yet</span>
          </span>
        </label>
        <label className="check wide">
          <input
            type="checkbox"
            checked={contact.callRequested}
            onChange={(event) => patch({ callRequested: event.target.checked })}
          />
          <span>
            <span className="choice-label">Please call me about this</span>
            <span className="choice-detail">Add a number above. We'll phone you. Email works either way.</span>
          </span>
        </label>
        <label className="wide">
          Anything we should know
          <textarea
            name="note"
            rows={4}
            maxLength={500}
            value={contact.note}
            onChange={(event) => patch({ note: event.target.value })}
          />
        </label>
      </div>
    </Section>
  );
}
