import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  RotateCcw,
} from 'lucide-react';
import { Button } from './ui/Button';
import { MaskedReveal } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';
import { useToast } from './ui/Toast';

const TOPICS = [
  'Strategic Partnership & Grants',
  "Women's Land Rights & Food Security",
  'Climate Justice & Livelihoods',
  'Youth & School Mentorship',
  'Community Support & Legal Guidance',
  'Volunteer, Research & Media',
];

const RECIPIENT_EMAIL = 'fidipakenya@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'sent'; note?: string }
  | { status: 'fallback'; reason: string };

interface ContactSectionProps {
  initialTopic?: string;
  standalone?: boolean;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  initialTopic,
  standalone = false,
}) => {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState(
    initialTopic && TOPICS.includes(initialTopic) ? initialTopic : TOPICS[0]
  );
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });

  useEffect(() => {
    if (initialTopic && TOPICS.includes(initialTopic)) {
      setTopic(initialTopic);
    }
  }, [initialTopic]);

  const validateField = (field: keyof FieldErrors, value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === 'name') {
      if (trimmed.length < 2) return 'Please enter your full name (at least 2 characters).';
    }
    if (field === 'email') {
      if (!trimmed) return 'Please enter your email address.';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address (e.g. name@org.org).';
    }
    if (field === 'message') {
      if (trimmed.length < 10) return 'Please share at least a brief sentence (10+ characters).';
    }
    return undefined;
  };

  const validateAll = (): FieldErrors => {
    const next: FieldErrors = {};
    const nameErr = validateField('name', name);
    const emailErr = validateField('email', email);
    const msgErr = validateField('message', message);
    if (nameErr) next.name = nameErr;
    if (emailErr) next.email = emailErr;
    if (msgErr) next.message = msgErr;
    return next;
  };

  const handleBlur = (field: keyof FieldErrors, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleChange = (
    field: keyof FieldErrors,
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    setter(value);
    if (submitState.status === 'fallback') {
      setSubmitState({ status: 'idle' });
    }
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleCopy = async (id: string, label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    toast(`${label} copied`, value);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const buildMailtoUrl = () => {
    const subject = `[FIDIPA Inquiry] ${topic} — ${name.trim()}`;
    const orgLine = organization.trim() ? `Organization: ${organization.trim()}\n` : '';
    const body = `Name: ${name.trim()}\nEmail: ${email.trim()}\n${orgLine}Topic: ${topic}\n\nMessage:\n${message.trim()}`;
    return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState.status === 'submitting') return;

    setTouched({ name: true, email: true, message: true });
    const nextErrors = validateAll();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      document.getElementById(`inq-${firstKey}`)?.focus();
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSubmitState({
        status: 'fallback',
        reason:
          'You appear to be offline right now. Your message is safely kept below — reconnect and try again, or send it directly using your email app.',
      });
      return;
    }

    setSubmitState({ status: 'submitting' });

    const payload = {
      name: name.trim(),
      email: email.trim(),
      organization: organization.trim(),
      topic,
      message: message.trim(),
      website: honeypot,
    };

    // Primary endpoint
    try {
      const res = await fetchWithTimeout(
        './send-inquiry.php',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        },
        15000
      );

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data.ok) {
          setSubmitState({
            status: 'sent',
            note: data.message,
          });
          toast('Message received', 'Thank you for reaching out to FIDIPA.');
          return;
        }
        if (res.status === 422 && data.fields) {
          setErrors(data.fields);
          setSubmitState({ status: 'idle' });
          const firstField = Object.keys(data.fields)[0];
          if (firstField) document.getElementById(`inq-${firstField}`)?.focus();
          return;
        }
        if (res.status === 429 && data.error) {
          setSubmitState({ status: 'fallback', reason: data.error });
          return;
        }
      }
    } catch {
      // Try backup relay below
    }

    // Secondary backup relay
    try {
      const relayRes = await fetchWithTimeout(
        `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            organization: payload.organization || 'Not specified',
            topic: payload.topic,
            message: payload.message,
            _subject: `[FIDIPA Website] ${payload.topic} — ${payload.name}`,
            _replyto: payload.email,
            _template: 'table',
            _captcha: 'false',
          }),
        },
        15000
      );

      if (relayRes.ok) {
        const relayData = await relayRes.json().catch(() => ({}));
        if (relayData.success === 'true' || relayData.success === true || relayRes.status === 200) {
          setSubmitState({
            status: 'sent',
            note: `Thank you, ${payload.name}. We have received your message and our team will reply within 2 business days.`,
          });
          toast('Message sent', 'Thank you for reaching out to FIDIPA.');
          return;
        }
      }
    } catch {
      // Preserve draft cleanly below
    }

    setSubmitState({
      status: 'fallback',
      reason:
        "We couldn't submit your message automatically right now, so we've kept everything you wrote ready below. You can send it via your email app or copy it in one click.",
    });
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setOrganization('');
    setTopic(TOPICS[0]);
    setMessage('');
    setTouched({});
    setErrors({});
    setSubmitState({ status: 'idle' });
  };

  const directoryRows = [
    {
      id: 'main-office',
      label: 'Main Office & Postal',
      primary: 'Kisumu Obambo, next to St. John Anglican Church Obambo',
      secondary: 'P.O. Box 62226 – 00200, Nairobi',
      copyVal:
        'Kisumu Obambo next to St. John Anglican Church Obambo, P.O. Box 62226, Code 00200 Nairobi',
    },
    {
      id: 'liaison',
      label: 'Nairobi Liaison Office',
      primary: 'Kayole Spine Road, D2 Hse 383',
      secondary: 'Nairobi, Kenya',
      copyVal: 'Kayole Spine Road D2 Hse 383 Nairobi',
    },
    {
      id: 'phone',
      label: 'Direct Telephone',
      primary: '+254 735 443 379',
      secondary: 'Monday – Friday · 8:00 AM – 5:00 PM EAT',
      href: 'tel:+254735443379',
      copyVal: '+254735443379',
    },
    {
      id: 'email',
      label: 'Email & Digital',
      primary: RECIPIENT_EMAIL,
      secondary: 'www.fidipa.org · @FidipaKenya (X)',
      href: `mailto:${RECIPIENT_EMAIL}`,
      copyVal: RECIPIENT_EMAIL,
    },
  ];

  const inputBase =
    'flex h-10 w-full rounded-md border bg-background px-3 py-2 text-[14px] text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background';

  return (
    <SectionFrame id="contact" subtle={!standalone} crosshairs className="scroll-mt-14">
      <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Structured Contact Directory */}
        <div className="bg-background lg:col-span-5">
          {!standalone ? (
            <div className="border-b border-border px-5 py-12 sm:px-8 lg:py-16">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Contact
              </p>
              <MaskedReveal>
                <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
                  Let&apos;s build <span className="italic">resilient</span> communities together.
                </h2>
              </MaskedReveal>
              <p className="mt-3 text-[14px] leading-[1.7] text-muted-foreground">
                For grant partnerships, institutional coalitions, community legal guidance, or
                grassroots solidarity across Kisumu, Nairobi, and Kwale.
              </p>
            </div>
          ) : (
            <div className="border-b border-border px-5 py-7 sm:px-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Secretariat &amp; Offices
              </p>
              <h2 className="mt-2 text-[1.2rem] font-semibold tracking-[-0.02em] text-foreground">
                Direct contact details
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                Visit, call, or copy any of our office details below.
              </p>
            </div>
          )}

          <div className="divide-y divide-border">
            {directoryRows.map((row) => (
              <div
                key={row.id}
                className="flex items-start justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/35 sm:px-8"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    {row.label}
                  </p>
                  {row.href ? (
                    <a
                      href={row.href}
                      className="mt-1 inline-block text-[14px] font-medium text-brand-ink hover:underline"
                    >
                      {row.primary}
                    </a>
                  ) : (
                    <p className="mt-1 text-[14px] font-medium text-foreground">{row.primary}</p>
                  )}
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">{row.secondary}</p>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleCopy(row.id, row.label, row.copyVal)}
                  aria-label={`Copy ${row.label}`}
                  title={`Copy ${row.label}`}
                  className="h-9 w-9 shrink-0"
                >
                  {copiedId === row.id ? (
                    <Check className="h-4 w-4 text-primary" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Friendly Correspondence Form */}
        <div className="bg-background px-5 py-10 sm:px-8 lg:col-span-7 lg:py-12">
          <div className="max-w-[560px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Write To Us
            </p>
            <h3 className="mt-2 text-[1.25rem] font-semibold tracking-[-0.02em] text-foreground">
              Send us a message
            </h3>
            <p className="mt-1.5 text-[13.5px] text-muted-foreground">
              Fill in the form below and a member of our team will respond promptly.
            </p>

            {submitState.status === 'sent' ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-7 rounded-lg border border-primary/30 bg-brand-soft p-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <h4 className="text-[15px] font-semibold text-foreground">
                      Thank you — message received
                    </h4>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                      {submitState.note ||
                        `Thank you, ${name.trim()}. We've received your inquiry regarding "${topic}" and will be in touch soon.`}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <Button type="button" variant="outline" size="sm" onClick={resetForm}>
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Send another message</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-7 space-y-5"
                noValidate
                aria-busy={submitState.status === 'submitting'}
              >
                {/* Hidden honeypot field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="inq-website">Website</label>
                  <input
                    id="inq-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-name" className="block text-[13px] font-medium text-foreground">
                      Full name <span className="text-primary" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => handleChange('name', e.target.value, setName)}
                      onBlur={(e) => handleBlur('name', e.target.value)}
                      placeholder="Jane Wanjiku"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'inq-name-error' : undefined}
                      required
                      className={`${inputBase} ${
                        errors.name ? 'border-red-500 focus-visible:ring-red-500' : 'border-input'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="inq-name-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-email" className="block text-[13px] font-medium text-foreground">
                      Email address <span className="text-primary" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => handleChange('email', e.target.value, setEmail)}
                      onBlur={(e) => handleBlur('email', e.target.value)}
                      placeholder="you@organization.org"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'inq-email-error' : undefined}
                      required
                      className={`${inputBase} ${
                        errors.email ? 'border-red-500 focus-visible:ring-red-500' : 'border-input'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="inq-email-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-org" className="block text-[13px] font-medium text-foreground">
                      Organization <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <input
                      id="inq-org"
                      type="text"
                      autoComplete="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="NGO, foundation, or group"
                      className={`${inputBase} border-input`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-topic" className="block text-[13px] font-medium text-foreground">
                      Area of interest
                    </label>
                    <select
                      id="inq-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className={`${inputBase} border-input`}
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t} className="bg-background text-foreground">
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="inq-message" className="block text-[13px] font-medium text-foreground">
                      Message <span className="text-primary" aria-hidden="true">*</span>
                    </label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {message.trim().length} / 4000
                    </span>
                  </div>
                  <textarea
                    id="inq-message"
                    rows={5}
                    maxLength={4000}
                    value={message}
                    onChange={(e) => handleChange('message', e.target.value, setMessage)}
                    onBlur={(e) => handleBlur('message', e.target.value)}
                    placeholder="Share how you would like to collaborate with or reach FIDIPA..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'inq-message-error' : undefined}
                    required
                    className={`flex w-full resize-y rounded-md border bg-background px-3 py-2.5 text-[14px] text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background ${
                      errors.message ? 'border-red-500 focus-visible:ring-red-500' : 'border-input'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="inq-message-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                {submitState.status === 'fallback' && (
                  <div
                    role="alert"
                    className="rounded-lg border border-border bg-muted/60 p-4 text-[13px]"
                  >
                    <p className="font-medium text-foreground">Send directly instead</p>
                    <p className="mt-1 leading-relaxed text-muted-foreground">
                      {submitState.reason}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a href={buildMailtoUrl()}>
                        <Button type="button" variant="primary" size="sm">
                          <Mail className="h-3.5 w-3.5" />
                          <span>Open in email app</span>
                        </Button>
                      </a>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleCopy(
                            'inquiry-draft',
                            'Message draft',
                            `To: ${RECIPIENT_EMAIL}\nSubject: [FIDIPA Inquiry] ${topic} — ${name}\nFrom: ${name} <${email}>\n\n${message}`
                          )
                        }
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy message</span>
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-[12px] text-muted-foreground">
                    We typically respond within 2 business days.
                  </p>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitState.status === 'submitting'}
                  >
                    {submitState.status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <span>Send message</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </SectionFrame>
  );
};
