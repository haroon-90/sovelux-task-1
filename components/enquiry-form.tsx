'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Plus,
} from 'lucide-react';
import {
  ENQUIRY_SERVICES,
  FIELD_LIMITS,
  SERVICE_DETAILS,
  formatDisplayDateTime,
  validateCreateEnquiry,
  type Enquiry,
  type EnquiryFieldErrors,
  type EnquiryService,
} from '@/lib/types';

interface EnquiryFormProps {
  onSuccess: (enquiry: Enquiry) => void;
  onViewEnquiry: (enquiry: Enquiry) => void;
}

export function EnquiryForm({ onSuccess, onViewEnquiry }: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedEnquiry, setSavedEnquiry] = useState<Enquiry | null>(null);

  const selectedServiceDescription =
    service && service in SERVICE_DETAILS
      ? SERVICE_DETAILS[service as EnquiryService]
      : null;

  const clearFieldError = (field: keyof EnquiryFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setService('');
    setMessage('');
    setFieldErrors({});
    setFormError(null);
    setSavedEnquiry(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const validation = validateCreateEnquiry({ name, email, service, message });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setFormError('Please correct the highlighted fields before submitting.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.sanitized),
      });

      const payload = (await response.json().catch(() => null)) as {
        enquiry?: Enquiry;
        error?: string;
        fieldErrors?: EnquiryFieldErrors;
      } | null;

      if (!response.ok || !payload?.enquiry) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setFormError(
          payload?.error ??
            'Could not save your enquiry right now. Please check your connection and try again.'
        );
        return;
      }

      setSavedEnquiry(payload.enquiry);
      onSuccess(payload.enquiry);
    } catch {
      setFormError(
        'Network error while saving your enquiry. Please verify the server is reachable and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (savedEnquiry) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-[#0F172A]">
            Enquiry saved
          </h2>
          <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-[#475569]">
            Thank you, {savedEnquiry.name}. Your request has been stored in the
            database and assigned reference{' '}
            <span className="font-mono font-medium tabular-nums text-[#0F172A]">
              {savedEnquiry.referenceId}
            </span>
            .
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#E2E8F0] py-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Client</dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {savedEnquiry.name}
              </dd>
              <dd className="text-xs text-[#64748B]">{savedEnquiry.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Service</dt>
              <dd className="mt-1 text-sm font-medium text-[#0F172A]">
                {savedEnquiry.service}
              </dd>
              <dd className="font-mono text-xs tabular-nums text-[#64748B]">
                {formatDisplayDateTime(savedEnquiry.createdAt)} ·{' '}
                <span className="font-sans font-semibold text-[#1D4ED8]">
                  {savedEnquiry.status}
                </span>
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onViewEnquiry(savedEnquiry)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#193C5E] whitespace-nowrap shrink-0"
            >
              <span>View in Enquiries</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Submit Another</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
      >
        <div className="border-b border-[#E2E8F0] pb-5">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#0F172A]">
            Record a new enquiry
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Fields marked required are validated before saving to the backend
            database.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Name */}
            <div>
              <label
                htmlFor="enquiry-name"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Full name <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="enquiry-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={FIELD_LIMITS.nameMax}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError('name');
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'enquiry-name-error' : undefined}
                placeholder="e.g., Maya Chen"
                className={`mt-1.5 w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none ${
                  fieldErrors.name
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#CBD5E1] focus:border-[#0F2942]'
                }`}
              />
              {fieldErrors.name && (
                <p
                  id="enquiry-name-error"
                  className="mt-1.5 text-xs text-[#B91C1C]"
                >
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="enquiry-email"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Email address <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="enquiry-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={FIELD_LIMITS.emailMax}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'enquiry-email-error' : undefined}
                placeholder="name@company.example"
                className={`mt-1.5 w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none ${
                  fieldErrors.email
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#CBD5E1] focus:border-[#0F2942]'
                }`}
              />
              {fieldErrors.email && (
                <p
                  id="enquiry-email-error"
                  className="mt-1.5 text-xs text-[#B91C1C]"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          {/* Service */}
          <div>
            <label
              htmlFor="enquiry-service"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Service of interest <span className="text-[#B91C1C]">*</span>
            </label>
            <div className="relative mt-1.5">
              <select
                id="enquiry-service"
                name="service"
                value={service}
                onChange={(e) => {
                  setService(e.target.value);
                  clearFieldError('service');
                }}
                aria-invalid={Boolean(fieldErrors.service)}
                aria-describedby={
                  fieldErrors.service
                    ? 'enquiry-service-error'
                    : selectedServiceDescription
                      ? 'enquiry-service-desc'
                      : undefined
                }
                className={`w-full min-h-[44px] appearance-none rounded-lg border bg-white pl-3.5 pr-10 py-2.5 text-sm transition-colors focus:outline-none ${
                  service ? 'text-[#0F172A]' : 'text-[#64748B]'
                } ${
                  fieldErrors.service
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#CBD5E1] focus:border-[#0F2942]'
                }`}
              >
                <option value="">Select a service...</option>
                {ENQUIRY_SERVICES.map((svc) => (
                  <option key={svc} value={svc} className="text-[#0F172A]">
                    {svc}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              />
            </div>
            {fieldErrors.service ? (
              <p
                id="enquiry-service-error"
                className="mt-1.5 text-xs text-[#B91C1C]"
              >
                {fieldErrors.service}
              </p>
            ) : selectedServiceDescription ? (
              <p
                id="enquiry-service-desc"
                className="mt-1.5 text-xs text-[#64748B]"
              >
                {selectedServiceDescription}
              </p>
            ) : null}
          </div>

          {/* Message */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="enquiry-message"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Message <span className="text-[#B91C1C]">*</span>
              </label>
              <span className="font-mono text-xs tabular-nums text-[#64748B]">
                {message.length}/{FIELD_LIMITS.messageMax}
              </span>
            </div>
            <textarea
              id="enquiry-message"
              name="message"
              rows={5}
              maxLength={FIELD_LIMITS.messageMax}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearFieldError('message');
              }}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={
                fieldErrors.message ? 'enquiry-message-error' : 'enquiry-message-help'
              }
              placeholder="Outline the goals, key requirements, or approximate timeline for this project..."
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none ${
                fieldErrors.message
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#CBD5E1] focus:border-[#0F2942]'
              }`}
            />
            {fieldErrors.message ? (
              <p
                id="enquiry-message-error"
                className="mt-1.5 text-xs text-[#B91C1C]"
              >
                {fieldErrors.message}
              </p>
            ) : (
              <p
                id="enquiry-message-help"
                className="mt-1.5 text-xs text-[#64748B]"
              >
                Minimum {FIELD_LIMITS.messageMin} characters. Avoid sharing
                sensitive credentials or real personal data.
              </p>
            )}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <button
            type="button"
            onClick={resetForm}
            disabled={submitting}
            className="inline-flex min-h-[42px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Reset form
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F2942] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#193C5E] disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap shrink-0"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? 'Saving enquiry...' : 'Submit Enquiry'}</span>
          </button>
        </div>
      </form>

      {/* Quiet side guidance */}
      <aside className="space-y-6 lg:pt-2">
        <div>
          <h3 className="text-sm font-semibold text-[#0F172A]">
            What happens next
          </h3>
          <ol className="mt-3 space-y-3 text-sm text-[#475569]">
            <li className="flex gap-3">
              <span className="font-mono text-xs tabular-nums text-[#64748B] pt-0.5">
                01
              </span>
              <span>
                Your enquiry is validated on the server and assigned a unique
                reference ID.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs tabular-nums text-[#64748B] pt-0.5">
                02
              </span>
              <span>
                It appears immediately in the Enquiries queue with status{' '}
                <strong className="font-medium text-[#1D4ED8]">New</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs tabular-nums text-[#64748B] pt-0.5">
                03
              </span>
              <span>
                Open the record anytime to update its status, add review notes,
                or export it.
              </span>
            </li>
          </ol>
        </div>

        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Sample data notice
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
            This application uses fictional client records for demonstration.
            Please submit test details and placeholder emails only.
          </p>
        </div>
      </aside>
    </div>
  );
}
