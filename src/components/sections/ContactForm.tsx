'use client';

import { useId, useState, type FormEvent } from 'react';
import { PROFILE } from '@/data/profile';
import { IconCheck, IconCopy, IconMail } from '@/components/ui/Icons';

type FieldName = 'name' | 'email' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;
type Status = { kind: 'error'; message: string } | { kind: 'ready'; mailto: string; plain: string } | null;

const TOPICS = [
  'Collaboration',
  'Studio project (VEYRA STUDIO)',
  'Opportunity or role',
  'Just saying hello',
  'Something else',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Honest contact composer. Nothing is sent by this page: valid input builds a
 * pre-filled `mailto:` draft which the visitor reviews and sends from their
 * own email app. A copy-to-clipboard fallback covers devices without a mail
 * handler, so the form never fakes a successful send.
 */
export function ContactForm() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>(null);
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');

  const clearError = (field: FieldName) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (status) setStatus(null);
    if (copied !== 'idle') setCopied('idle');
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Please enter a valid email address so a reply can reach you.';
    if (message.trim().length < 10) next.message = 'Please write a slightly longer message (at least 10 characters).';
    return next;
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus({ kind: 'error', message: 'Please fix the highlighted fields first. Nothing has been sent or opened.' });
      setCopied('idle');
      const first = (['name', 'email', 'message'] as FieldName[]).find((field) => next[field]);
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    const subject = `[NEXUS INFINITY] ${topic} — ${name.trim()}`;
    const body = `${message.trim()}\n\n— ${name.trim()}\n${email.trim()}`;
    const plain = `To: ${PROFILE.email}\nSubject: ${subject}\n\n${body}`;
    const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setCopied('idle');
    setStatus({ kind: 'ready', mailto, plain });
    // Hand off to the visitor's own email client; the message is NOT sent yet.
    window.location.href = mailto;
  };

  const onCopy = async () => {
    if (!status || status.kind !== 'ready') return;
    const ok = await copyText(status.plain);
    setCopied(ok ? 'ok' : 'fail');
  };

  const fieldIds = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    topic: `${uid}-topic`,
    message: `${uid}-message`,
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Compose an email to Piyush Verma">
      <div className="field-row">
        <div className="field">
          <label htmlFor={fieldIds.name}>Your name</label>
          <input
            id={fieldIds.name}
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError('name');
            }}
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={errors.name ? `${fieldIds.name}-error` : undefined}
            placeholder="How should I address you?"
          />
          {errors.name ? (
            <span className="err" id={`${fieldIds.name}-error`} role="alert">
              {errors.name}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={fieldIds.email}>Your email</label>
          <input
            id={fieldIds.email}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError('email');
            }}
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? `${fieldIds.email}-error` : undefined}
            placeholder="you@example.com"
          />
          {errors.email ? (
            <span className="err" id={`${fieldIds.email}-error`} role="alert">
              {errors.email}
            </span>
          ) : null}
        </div>
      </div>

      <div className="field">
        <label htmlFor={fieldIds.topic}>What is this about?</label>
        <select id={fieldIds.topic} name="topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
          {TOPICS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor={fieldIds.message}>Your message</label>
        <textarea
          id={fieldIds.message}
          name="message"
          rows={4}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            clearError('message');
          }}
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={errors.message ? `${fieldIds.message}-error` : undefined}
          placeholder="A few lines about the idea, project or question on your mind…"
        />
        {errors.message ? (
          <span className="err" id={`${fieldIds.message}-error`} role="alert">
            {errors.message}
          </span>
        ) : null}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-cyan">
          <IconMail size={14} />
          Prepare email draft
        </button>
        <a href={`mailto:${PROFILE.email}`} className="btn btn-ghost">
          Open mail app directly
        </a>
      </div>

      <p className="form-honesty">
        Nothing is transmitted from this page. Submitting validates your message and opens a pre-filled draft in your
        own email app — it is only sent when you press Send there.
      </p>

      {status?.kind === 'error' ? (
        <div className="form-status is-error" role="alert">
          {status.message}
        </div>
      ) : null}

      {status?.kind === 'ready' ? (
        <div className="form-status" role="status">
          <strong>Draft prepared — not sent yet.</strong> Your email app should open with the message pre-filled. Press{' '}
          <em>Send</em> there to deliver it. If nothing opened, use the buttons below, or copy the message and email it
          to <strong>{PROFILE.email}</strong>.
          <div className="form-actions" style={{ marginTop: '0.65rem' }}>
            <a href={status.mailto} className="btn btn-primary" style={{ padding: '0.6rem 1rem', fontSize: '0.62rem' }}>
              <IconMail size={13} />
              Open email draft
            </a>
            <button type="button" className="btn btn-ghost" style={{ padding: '0.6rem 1rem', fontSize: '0.62rem' }} onClick={onCopy}>
              {copied === 'ok' ? <IconCheck size={13} /> : <IconCopy size={13} />}
              {copied === 'ok' ? 'Copied' : 'Copy message'}
            </button>
          </div>
          {copied === 'ok' ? (
            <p style={{ margin: '0.55rem 0 0' }}>
              Copied — paste it into an email to {PROFILE.email}.
            </p>
          ) : null}
          {copied === 'fail' ? (
            <p style={{ margin: '0.55rem 0 0' }}>
              Clipboard access was blocked. You can select and copy the text below manually:
              <textarea
                readOnly
                value={status.plain}
                rows={5}
                aria-label="Message text to copy manually"
                style={{
                  width: '100%',
                  marginTop: '0.5rem',
                  padding: '0.55rem 0.65rem',
                  borderRadius: 10,
                  border: '1px solid var(--line-strong)',
                  background: 'rgba(4,7,13,0.75)',
                  color: 'var(--ink)',
                  fontSize: '0.76rem',
                  lineHeight: 1.5,
                }}
              />
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
