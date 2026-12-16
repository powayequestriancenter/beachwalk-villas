"use client";

// Contact / inquiry form. Prepares a plain-text email draft locally (no backend);
// the visitor reviews it, then opens their own email app or copies the text.
// The form logic below is the Astro site's script, unchanged apart from cleanup
// on unmount. Pure draft logic and tests: src/lib/contact-draft.ts.

import { useEffect } from "react";
import { CONTACT_RECIPIENT, prepareEmailDraft } from "@/lib/contact-draft";
import type { EmailDraft, InquiryErrors, InquiryFields } from "@/lib/contact-draft";
import { site } from "@/lib/site";

interface ContactFormProps {
  title?: string;
  showVillaSelect?: boolean;
  preselectVilla?: string;
}

const villas = [
  "Poolside Studio #9",
  "Poolside Studio #10",
  "Garden View Villa #3",
  "Ocean Front Villa #7",
  "Avenue View Villa #1",
  "Avenue View Villa #2",
  "Ocean View Villa #4",
  "Ocean Front Villa #6",
  "Ocean Front Villa #8",
  "Ocean View Penthouse #5",
];

const fieldClass =
  "w-full rounded-xl border border-brand-border bg-sand/40 px-4 py-3 text-sm text-navy placeholder:text-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-seafoam focus:border-seafoam transition";
const labelClass = "block text-sm font-semibold text-navy mb-1.5";
const errorClass = "mt-1 text-sm text-terracotta";
const buttonFocusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-seafoam disabled:opacity-60";

function enhanceForm(signal: AbortSignal): void {
    const form = document.getElementById("contact-form") as HTMLFormElement | null;
    const fieldset = document.getElementById("contact-form-fields") as HTMLFieldSetElement | null;
    const status = document.getElementById("form-status");
    const preview = document.getElementById("email-draft");
    const subjectPreview = document.getElementById("draft-subject") as HTMLTextAreaElement | null;
    const messagePreview = document.getElementById("draft-message") as HTMLTextAreaElement | null;
    const openButton = document.getElementById("open-email") as HTMLButtonElement | null;
    const copySubjectButton = document.getElementById("copy-subject") as HTMLButtonElement | null;
    const copyMessageButton = document.getElementById("copy-message") as HTMLButtonElement | null;
    const longNotice = document.getElementById("draft-long-notice");

    if (form && fieldset && status && preview && subjectPreview && messagePreview && openButton && copySubjectButton && copyMessageButton && longNotice) {
      const fields: (keyof InquiryFields)[] = ["firstName", "lastName", "email", "phone", "villa", "checkin", "checkout", "guests", "message"];
      type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      const controlFor = (name: string): FormControl | null => {
        const control = form.elements.namedItem(name);
        return control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement ? control : null;
      };
      const readValues = (): InquiryFields => {
        const data = new FormData(form);
        return Object.fromEntries(fields.map((name) => [name, String(data.get(name) ?? "")])) as unknown as InquiryFields;
      };
      const setStatus = (message: string, isError = false) => {
        status.textContent = message;
        status.hidden = false;
        status.classList.toggle("text-terracotta", isError);
        status.classList.toggle("text-brand-muted", !isError);
      };
      const clearError = (name: string) => {
        const control = controlFor(name);
        control?.setCustomValidity("");
        control?.removeAttribute("aria-invalid");
        const error = document.getElementById(`${name}-error`);
        if (error) { error.textContent = ""; error.hidden = true; }
      };

      let draft: EmailDraft | null = null;
      let preparedValues = "";
      const invalidateDraft = () => {
        if (!draft) return;
        draft = null;
        preparedValues = "";
        preview.hidden = true;
        subjectPreview.value = messagePreview.value = "";
        longNotice.hidden = true;
        openButton.disabled = copySubjectButton.disabled = copyMessageButton.disabled = true;
        setStatus("Your answers changed. Prepare your email draft again.");
      };
      const currentDraft = (): EmailDraft | null => {
        // Also catches autofill or programmatic edits that did not emit an event.
        if (JSON.stringify(readValues()) !== preparedValues) invalidateDraft();
        return draft;
      };

      const handleEdit = (event: Event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) {
          if (!fields.includes(target.name as keyof InquiryFields)) return;
          clearError(target.name);
          if (target.name === "checkin") clearError("checkout");
          invalidateDraft();
        }
      };
      form.addEventListener("input", handleEdit, { signal });
      form.addEventListener("change", handleEdit, { signal });

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        fields.forEach(clearError);
        const result = prepareEmailDraft(readValues());
        const errors: InquiryErrors = result.ok ? {} : { ...result.errors };
        for (const name of fields) {
          const control = controlFor(name);
          if (control && !control.validity.valid && !errors[name]) errors[name] = control.validationMessage;
        }
        if (Object.keys(errors).length || !result.ok) {
          invalidateDraft();
          for (const name of fields) {
            const message = errors[name];
            if (!message) continue;
            const control = controlFor(name);
            control?.setCustomValidity(message);
            control?.setAttribute("aria-invalid", "true");
            const error = document.getElementById(`${name}-error`);
            if (error) { error.textContent = message; error.hidden = false; }
          }
          setStatus("Please check the highlighted fields before preparing your draft.", true);
          form.reportValidity();
          return;
        }

        for (const name of fields) {
          const control = controlFor(name);
          if (control) control.value = result.values[name];
        }
        draft = result.draft;
        preparedValues = JSON.stringify(readValues());
        subjectPreview.value = draft.subject;
        messagePreview.value = draft.body;
        longNotice.hidden = !draft.exceedsMailtoPolicy;
        openButton.setAttribute("aria-describedby", draft.exceedsMailtoPolicy ? "draft-open-help draft-long-notice" : "draft-open-help");
        preview.hidden = false;
        openButton.disabled = copySubjectButton.disabled = copyMessageButton.disabled = false;
        setStatus("Your draft is ready.");
        document.getElementById("email-draft-title")?.focus();
      }, { signal });

      openButton.addEventListener("click", () => {
        const current = currentDraft();
        if (!current) return;
        // Long drafts deliberately open only the fixed recipient, as explained above.
        window.location.href = current.exceedsMailtoPolicy ? `mailto:${CONTACT_RECIPIENT}` : current.mailto;
        setStatus(current.exceedsMailtoPolicy
          ? "Copy the complete subject and message into your email app, review them, and press Send."
          : "Review the draft in your email app and press Send. If it did not open, use the copy options.");
      }, { signal });

      const copyDraftPart = async (part: "subject" | "body") => {
        const current = currentDraft();
        if (!current) return;
        try {
          if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
          await navigator.clipboard.writeText(current[part]);
          if (currentDraft() === current) setStatus(part === "subject" ? "Subject copied." : "Message copied.");
        } catch {
          if (currentDraft() !== current) return;
          const target = part === "subject" ? subjectPreview : messagePreview;
          target.focus();
          target.select();
          setStatus("Automatic copying is unavailable. Copy the selected text manually and paste it into your email app.");
        }
      };
      copySubjectButton.addEventListener("click", () => { void copyDraftPart("subject"); }, { signal });
      copyMessageButton.addEventListener("click", () => { void copyDraftPart("body"); }, { signal });

      fieldset.disabled = false;
      const enhancementNote = document.getElementById("contact-form-enhancement");
      if (enhancementNote) enhancementNote.hidden = true;
    }
}

export default function ContactForm({
  title = "Prepare an Email Inquiry",
  showVillaSelect = false,
  preselectVilla,
}: ContactFormProps) {
  useEffect(() => {
    const controller = new AbortController();
    enhanceForm(controller.signal);
    return () => controller.abort();
  }, []);

  return (
    <div className="card p-8 md:p-10">
      <h2 className="font-serif text-h2 mb-2">{title}</h2>
      <p className="text-sm text-brand-muted mb-3">
        Prefer to talk? Call us at{" "}
        <a href={site.phoneHref} className="text-seafoam font-semibold hover:underline">{site.phone}</a>.
      </p>
      <p id="contact-form-help" className="text-sm text-brand-muted mb-5">
        We’ll prepare an email using your answers. You can review it before opening your email app.
      </p>
      <p id="contact-form-enhancement" className="text-sm text-brand-muted mb-5">
        Enable JavaScript to use this draft form. You can also email{" "}
        <a href={`mailto:${CONTACT_RECIPIENT}`} className={`text-seafoam font-semibold underline break-all ${buttonFocusClass}`}>{CONTACT_RECIPIENT}</a> directly.
      </p>

      {/* Disabled until the client handlers attach: no native submission can leak answers. */}
      <form id="contact-form" className="space-y-5" aria-describedby="contact-form-help" noValidate>
        <fieldset id="contact-form-fields" disabled className="space-y-5">
          <legend className="sr-only">Your inquiry details</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="firstName" className={labelClass}>First Name *</label>
              <input id="firstName" name="firstName" type="text" autoComplete="given-name" required className={fieldClass} placeholder="Jane" aria-describedby="firstName-error" />
              <p id="firstName-error" className={errorClass} hidden></p>
            </div>
            <div>
              <label htmlFor="lastName" className={labelClass}>Last Name *</label>
              <input id="lastName" name="lastName" type="text" autoComplete="family-name" required className={fieldClass} placeholder="Smith" aria-describedby="lastName-error" />
              <p id="lastName-error" className={errorClass} hidden></p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="email" className={labelClass}>Email *</label>
              <input id="email" name="email" type="email" autoComplete="email" required className={fieldClass} placeholder="jane@email.com" aria-describedby="email-error" />
              <p id="email-error" className={errorClass} hidden></p>
            </div>
            <div>
              <label htmlFor="phone" className={labelClass}>Phone</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" className={fieldClass} placeholder="(760) 555-0100" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="guests" className={labelClass}>Number of Guests *</label>
              <input id="guests" name="guests" type="number" inputMode="numeric" min="1" step="1" required className={fieldClass} placeholder="2" aria-describedby="guests-error" />
              <p id="guests-error" className={errorClass} hidden></p>
            </div>
            {
              showVillaSelect && (
                <div>
                  <label htmlFor="villa" className={labelClass}>Villa of Interest</label>
                  <select id="villa" name="villa" className={fieldClass} defaultValue={preselectVilla ?? ""}>
                    <option value="">Select a villa…</option>
                    {villas.map((villa) => (
                      <option key={villa} value={villa}>{villa}</option>
                    ))}
                  </select>
                </div>
              )
            }
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="checkin" className={labelClass}>Check-In Date</label>
              <input id="checkin" name="checkin" type="date" className={fieldClass} aria-describedby="checkin-error" />
              <p id="checkin-error" className={errorClass} hidden></p>
            </div>
            <div>
              <label htmlFor="checkout" className={labelClass}>Check-Out Date</label>
              <input id="checkout" name="checkout" type="date" className={fieldClass} aria-describedby="checkout-error" />
              <p id="checkout-error" className={errorClass} hidden></p>
            </div>
          </div>

          <div>
            <label htmlFor="message" className={labelClass}>Message *</label>
            <textarea id="message" name="message" rows={5} required className={`${fieldClass} resize-y`} aria-describedby="message-error" placeholder="Tell us about your stay, questions, or special requests…"></textarea>
            <p id="message-error" className={errorClass} hidden></p>
          </div>

          {preselectVilla && !showVillaSelect && <input type="hidden" name="villa" value={preselectVilla} />}

          <button id="prepare-email" type="submit" className={`btn btn-primary w-full sm:w-auto ${buttonFocusClass}`}>Prepare Email Draft</button>
        </fieldset>

        <p id="form-status" role="status" aria-live="polite" className="text-sm font-medium text-brand-muted" hidden></p>

        <section id="email-draft" aria-labelledby="email-draft-title" className="border-t border-brand-border pt-6 space-y-5" hidden>
          <h3 id="email-draft-title" tabIndex={-1} className={`font-serif text-h3 ${buttonFocusClass}`}>Your draft is ready</h3>
          <p className="text-sm text-navy">
            <strong>Recipient:</strong>{" "}
            <span className="break-all select-text">{CONTACT_RECIPIENT}</span>
          </p>
          <div>
            <label htmlFor="draft-subject" className={labelClass}>Subject</label>
            <textarea id="draft-subject" rows={2} readOnly className={`${fieldClass} resize-y`}></textarea>
          </div>
          <div>
            <label htmlFor="draft-message" className={labelClass}>Message preview</label>
            <textarea id="draft-message" rows={15} readOnly className={`${fieldClass} resize-y`}></textarea>
          </div>
          <p id="draft-long-notice" className="text-sm text-navy" hidden>
            This draft is too long to reliably pass to an email app. Copy the complete subject and message.
            “Open My Email App” will open a new email addressed to {CONTACT_RECIPIENT}, without inserting the draft text.
          </p>
          <p id="draft-open-help" className="text-sm text-brand-muted">
            Open your email app, review the details, and press Send. If your app includes AI writing tools,
            you can use them to refine the wording before sending.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <button id="open-email" type="button" disabled aria-describedby="draft-open-help" className={`btn btn-primary ${buttonFocusClass}`}>Open My Email App</button>{" "}
            <button id="copy-subject" type="button" disabled className={`btn btn-outline ${buttonFocusClass}`}>Copy Subject</button>{" "}
            <button id="copy-message" type="button" disabled className={`btn btn-outline ${buttonFocusClass}`}>Copy Message</button>
          </div>
          <p id="draft-copy-help" className="text-sm text-brand-muted">
            If your email app does not open or copying is unavailable, select the subject and message above
            and copy them manually into a new email to {CONTACT_RECIPIENT}.
          </p>
        </section>
      </form>
    </div>
  );
}
