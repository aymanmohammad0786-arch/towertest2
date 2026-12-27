import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { z } from 'zod';

interface RegistrationSectionProps {
  levels: number[];
  prefilledLevel: number;
}

interface RegisterApiResponse {
  ok?: boolean;
  level?: number;
  status?: string;
  message?: string;
}

type FieldErrors = Partial<Record<'floor' | 'fullName' | 'email' | 'phone' | 'comments' | 'consent', string>>;

const NO_CONTROL_CHARS = /^[^\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]*$/;
const PHONE_REGEX = /^[+0-9()\-\s]*$/;

function buildClientSchema(minFloor: number, maxFloor: number) {
  return z.object({
    floor: z.number().int().min(minFloor, 'Please select a valid level.').max(maxFloor, 'Please select a valid level.'),
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(120, 'Full name must be at most 120 characters.')
      .regex(NO_CONTROL_CHARS, 'Full name contains invalid characters.'),
    email: z
      .string()
      .trim()
      .email('Please enter a valid email address.')
      .max(200, 'Email address is too long.')
      .regex(NO_CONTROL_CHARS, 'Email contains invalid characters.'),
    phone: z
      .string()
      .trim()
      .max(32, 'Phone number must be at most 32 characters.')
      .regex(PHONE_REGEX, 'Phone number may only contain digits, +, (), -, and spaces.')
      .optional()
      .or(z.literal('')),
    comments: z
      .string()
      .trim()
      .max(500, 'Comments must be at most 500 characters.')
      .regex(NO_CONTROL_CHARS, 'Comments contain invalid characters.')
      .optional()
      .or(z.literal('')),
    consent: z.literal(true, {
      message: 'You must consent before submitting.',
    }),
  });
}

export function RegistrationSection({ levels, prefilledLevel }: RegistrationSectionProps) {
  // Independent form floor state so changing it never alters the tower/tour selection
  const [formFloor, setFormFloor] = useState<number>(prefilledLevel);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [comments, setComments] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [registeredMap, setRegisteredMap] = useState<Record<number, 'Registered'>>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'ok' | 'error'>('ok');

  useEffect(() => {
    setFormFloor(prefilledLevel);
  }, [prefilledLevel]);

  const refreshStatuses = useCallback(async () => {
    try {
      const res = await fetch('/api/registrations', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { statuses?: Record<number, 'Registered'> };
      if (data.statuses) {
        setRegisteredMap(data.statuses);
      }
    } catch {
      // Quietly ignore offline status refresh
    }
  }, []);

  useEffect(() => {
    void refreshStatuses();
  }, [refreshStatuses]);

  const isSelectedFloorClaimed = registeredMap[formFloor] === 'Registered';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setStatusMessage(null);
    const minFloor = levels[0] ?? 1;
    const maxFloor = levels[levels.length - 1] ?? 18;
    const parsed = buildClientSchema(minFloor, maxFloor).safeParse({
      floor: formFloor,
      fullName,
      email,
      phone,
      comments,
      consent,
    });

    if (!parsed.success) {
      const errs: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      setStatusKind('error');
      setStatusMessage('Please correct the highlighted fields and try again.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          floor: parsed.data.floor,
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          phone: parsed.data.phone ?? '',
          comments: parsed.data.comments ?? '',
          consent: true,
          website,
          turnstileToken: '',
        }),
      });

      const data = (await res.json()) as RegisterApiResponse;

      if (res.ok && data.ok) {
        setStatusKind('ok');
        setStatusMessage(data.message ?? `Level ${formFloor} is registered.`);
        setRegisteredMap((prev) => ({ ...prev, [formFloor]: 'Registered' }));
        setFullName('');
        setEmail('');
        setPhone('');
        setComments('');
        setConsent(false);
      } else {
        setStatusKind('error');
        setStatusMessage(data.message ?? 'Unable to complete registration.');
        if (res.status === 409) {
          setRegisteredMap((prev) => ({ ...prev, [formFloor]: 'Registered' }));
        }
      }
    } catch {
      setStatusKind('error');
      setStatusMessage('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="register" className="ph-section" aria-labelledby="register-heading">
      <div className="ph-container ph-contact-grid">
        <div>
          <p className="ph-eyebrow">Book A Visit</p>
          <h2 id="register-heading" className="ph-heading">
            Schedule Your
            <span className="ph-heading-accent">Private Showing</span>
          </h2>
          <p className="ph-copy" style={{ marginTop: 20 }}>
            Submit your expression of interest for a preferred residential level. Verified
            concierge contact details, office hours, and viewing locations will be published
            once confirmed.
          </p>

          <div className="ph-contact-info-list">
            <div className="ph-contact-info-row">
              <div className="ph-icon-box ph-pin-pulse" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </div>
              <div>
                <span className="ph-contact-info-label">Location</span>
                <span className="ph-contact-info-val">To be confirmed</span>
              </div>
            </div>

            <div className="ph-contact-info-row">
              <div className="ph-icon-box" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="5" width="18" height="14" rx="1" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </div>
              <div>
                <span className="ph-contact-info-label">Enquiries</span>
                <span className="ph-contact-info-val">Via expression of interest form</span>
              </div>
            </div>

            <div className="ph-contact-info-row">
              <div className="ph-icon-box" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <div>
                <span className="ph-contact-info-label">Availability</span>
                <span className="ph-contact-info-val">One registration per floor · 30-day retention</span>
              </div>
            </div>
          </div>

          <div className="ph-location-plate">
            <img src="/images/tower.webp" alt="Marina Tower architectural elevation" loading="lazy" />
            <span>Marina Tower · Illustrative Waterfront Concept</span>
          </div>
        </div>

        <div className="ph-form-card">
          <form className="register-form" onSubmit={handleSubmit} noValidate>
            <div className="register-field">
              <label htmlFor="reg-floor">Preferred Residence / Floor</label>
              <select
                id="reg-floor"
                name="floor"
                value={formFloor}
                aria-invalid={Boolean(fieldErrors.floor)}
                aria-describedby={fieldErrors.floor ? 'err-floor' : undefined}
                onChange={(e) => setFormFloor(Number(e.target.value))}
              >
                {levels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Level {String(lvl).padStart(2, '0')}
                    {registeredMap[lvl] === 'Registered' ? ' — Registered' : ''}
                  </option>
                ))}
              </select>
              {fieldErrors.floor && <span id="err-floor" role="alert" style={{ color: '#f4b2b2', fontSize: '0.78rem' }}>{fieldErrors.floor}</span>}
            </div>

            {isSelectedFloorClaimed && (
              <p className="register-status" role="status">
                Level {String(formFloor).padStart(2, '0')}: Registered
              </p>
            )}

            <div className="register-field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                name="fullName"
                type="text"
                autoComplete="name"
                maxLength={120}
                required
                value={fullName}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? 'err-name' : undefined}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
              />
              {fieldErrors.fullName && <span id="err-name" role="alert" style={{ color: '#f4b2b2', fontSize: '0.78rem' }}>{fieldErrors.fullName}</span>}
            </div>

            <div className="register-field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={200}
                required
                value={email}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'err-email' : undefined}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              {fieldErrors.email && <span id="err-email" role="alert" style={{ color: '#f4b2b2', fontSize: '0.78rem' }}>{fieldErrors.email}</span>}
            </div>

            <div className="register-field">
              <label htmlFor="reg-phone">Phone (optional)</label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={32}
                value={phone}
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional contact number"
              />
              {fieldErrors.phone && <span id="err-phone" role="alert" style={{ color: '#f4b2b2', fontSize: '0.78rem' }}>{fieldErrors.phone}</span>}
            </div>

            <div className="register-field">
              <label htmlFor="reg-comments">Comments (optional)</label>
              <textarea
                id="reg-comments"
                name="comments"
                rows={3}
                maxLength={500}
                value={comments}
                aria-invalid={Boolean(fieldErrors.comments)}
                aria-describedby={fieldErrors.comments ? 'err-comments' : undefined}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Preferred viewing notes (optional)"
              />
              {fieldErrors.comments && <span id="err-comments" role="alert" style={{ color: '#f4b2b2', fontSize: '0.78rem' }}>{fieldErrors.comments}</span>}
            </div>

            {/* Honeypot field hidden from human users */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="reg-website">Website</label>
              <input
                id="reg-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <label className="register-consent" htmlFor="reg-consent">
              <input
                id="reg-consent"
                name="consent"
                type="checkbox"
                required
                checked={consent}
                aria-invalid={Boolean(fieldErrors.consent)}
                aria-describedby={fieldErrors.consent ? 'err-consent' : undefined}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I consent to my submitted details being stored solely to record this
                expression of interest for up to 30 days.
              </span>
            </label>
            {fieldErrors.consent && <span id="err-consent" role="alert" style={{ color: '#f4b2b2', fontSize: '0.78rem' }}>{fieldErrors.consent}</span>}

            <button type="submit" className="floor-enter-btn register-submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Inquiry'}
            </button>

            <p className="register-disclaimer">
              Registering your interest does not constitute a property booking, reservation,
              allotment or purchase.
            </p>

            {statusMessage && (
              <p
                className={`register-status${statusKind === 'error' ? ' register-status--error' : ''}`}
                role={statusKind === 'error' ? 'alert' : 'status'}
                aria-live="polite"
              >
                {statusMessage}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
