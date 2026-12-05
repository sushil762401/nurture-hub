import { useRef, useState, type FormEvent } from "react";
import { sendContactEnquiry } from "@/lib/contact.functions";

const fields = [
  {
    name: "firstName",
    label: "First Name",
    type: "text",
    autoComplete: "given-name",
    required: true,
    maxLength: 100,
  },
  {
    name: "lastName",
    label: "Last Name",
    type: "text",
    autoComplete: "family-name",
    required: false,
    maxLength: 100,
  },
  {
    name: "phone",
    label: "Phone No.",
    type: "tel",
    autoComplete: "tel",
    required: true,
    maxLength: 50,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    required: true,
    maxLength: 254,
  },
];
const fieldGroup =
  "elementor-field-group elementor-column elementor-col-100 [&]:items-center flex-wrap mb-[10px] pl-[calc(5px)] pr-[calc(5px)]";
const inputClass = "elementor-field elementor-size-sm elementor-field-textual grow align-middle";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const inFlight = useRef(false);
  const sending = status === "sending";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    inFlight.current = true;
    setStatus("sending");
    try {
      await sendContactEnquiry({ data: new FormData(form) });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <form
      className="elementor-form"
      method="post"
      onSubmit={submit}
      onChange={() => setStatus("idle")}
    >
      <div className="elementor-form-fields-wrapper elementor-labels-above flex-wrap mb-[-10px] ml-[calc(-5px)] mr-[calc(-5px)]">
        {fields.map(({ name, label, ...attributes }) => (
          <div className={fieldGroup} key={name}>
            <label className="elementor-field-label [cursor:pointer]" htmlFor={`contact-${name}`}>
              {label}
            </label>
            <input
              className={inputClass}
              id={`contact-${name}`}
              name={name}
              placeholder={label}
              size={1}
              readOnly={sending}
              {...attributes}
            />
          </div>
        ))}
        <div className={fieldGroup}>
          <label className="elementor-field-label [cursor:pointer]" htmlFor="contact-message">
            Message
          </label>
          <textarea
            className={`${inputClass} [overflow:auto]`}
            id="contact-message"
            name="message"
            rows={4}
            maxLength={5000}
            placeholder="Message"
            readOnly={sending}
          />
        </div>
        <div className={`${fieldGroup} elementor-field-type-submit e-form__buttons items-end`}>
          <button
            className="elementor-button elementor-size-sm [&]:text-center [flex-basis:100%]"
            type="submit"
            disabled={sending}
            aria-busy={sending}
          >
            <span className="elementor-button-content-wrapper [&]:items-center flex-row gap-[5px] [&]:justify-center [text-decoration:inherit]">
              {sending && <span className="nh-contact-spinner" aria-hidden="true" />}
              <span className="elementor-button-text whitespace-normal [text-decoration:inherit]">
                {sending ? "Sending…" : "Send"}
              </span>
            </span>
          </button>
        </div>
      </div>
      <div className="nh-contact-status" role="status" aria-live="polite">
        {status === "sending" && "Sending your enquiry…"}
        {status === "sent" && "Thank you. Your enquiry has been sent."}
        {status === "error" &&
          "We couldn’t confirm delivery. Please try again or contact us on WhatsApp."}
      </div>
    </form>
  );
}
