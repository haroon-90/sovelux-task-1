'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  Loader2,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  ENQUIRY_STATUSES,
  FIELD_LIMITS,
  STATUS_STYLES,
  formatDisplayDateTime,
  type Enquiry,
  type EnquiryStatus,
} from '@/lib/types';

interface EnquiryDetailDrawerProps {
  enquiry: Enquiry | null;
  onClose: () => void;
  onStatusChange: (id: string, status: EnquiryStatus) => Promise<void>;
  onNotesSave: (id: string, notes: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function DrawerContent({
  enquiry,
  onClose,
  onStatusChange,
  onNotesSave,
  onDelete,
}: Omit<EnquiryDetailDrawerProps, 'enquiry'> & { enquiry: Enquiry }) {
  const [notesDraft, setNotesDraft] = useState(enquiry.notes ?? '');
  const [updatingStatus, setUpdatingStatus] = useState<EnquiryStatus | null>(null);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'ref' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!notesSavedNotice) return;
    const t = setTimeout(() => setNotesSavedNotice(false), 2500);
    return () => clearTimeout(t);
  }, [notesSavedNotice]);

  useEffect(() => {
    if (!copiedField) return;
    const t = setTimeout(() => setCopiedField(null), 1800);
    return () => clearTimeout(t);
  }, [copiedField]);

  const handleCopy = async (value: string, field: 'email' | 'ref') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const handleStatusClick = async (nextStatus: EnquiryStatus) => {
    if (enquiry.status === nextStatus || updatingStatus) return;
    setActionError(null);
    setUpdatingStatus(nextStatus);
    try {
      await onStatusChange(enquiry.id, nextStatus);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not update the status. Please try again.'
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleSaveNotes = async () => {
    if (savingNotes) return;
    setActionError(null);
    setSavingNotes(true);
    try {
      await onNotesSave(enquiry.id, notesDraft);
      setNotesSavedNotice(true);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not save notes. Please try again.'
      );
    } finally {
      setSavingNotes(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setActionError(null);
    setDeleting(true);
    try {
      await onDelete(enquiry.id);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not delete this enquiry. Please try again.'
      );
      setDeleting(false);
    }
  };

  const notesDirty = notesDraft.trim() !== (enquiry.notes ?? '').trim();

  return (
    <motion.aside
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <button
              type="button"
              onClick={() => handleCopy(enquiry.referenceId, 'ref')}
              className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#334155] transition-colors hover:text-[#0F2942]"
              title="Copy reference ID"
            >
              <span>{enquiry.referenceId}</span>
              {copiedField === 'ref' ? (
                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#94A3B8]" />
              )}
            </button>
            <span aria-hidden="true">·</span>
            <span
              className={`font-medium ${STATUS_STYLES[enquiry.status].text}`}
            >
              {enquiry.status}
            </span>
          </div>
          <h2
            id="drawer-enquiry-title"
            className="mt-1.5 truncate font-display text-xl font-semibold tracking-tight text-[#0F172A]"
          >
            {enquiry.name}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          aria-label="Close enquiry details"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {actionError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Metadata grid */}
        <dl className="grid grid-cols-1 gap-4 border-b border-[#E2E8F0] pb-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Email</dt>
            <dd className="mt-1 flex items-center gap-2 text-sm text-[#0F172A]">
              <a
                href={`mailto:${enquiry.email}`}
                className="truncate underline decoration-[#CBD5E1] underline-offset-2 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8]"
              >
                {enquiry.email}
              </a>
              <button
                type="button"
                onClick={() => handleCopy(enquiry.email, 'email')}
                className="shrink-0 rounded p-1 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                aria-label="Copy email address"
                title="Copy email address"
              >
                {copiedField === 'email' ? (
                  <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-[#64748B]">
              Service of interest
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#0F172A]">
              {enquiry.service}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-[#64748B]">Submitted</dt>
            <dd className="mt-1 font-mono text-xs tabular-nums text-[#334155]">
              {formatDisplayDateTime(enquiry.createdAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-[#64748B]">Last updated</dt>
            <dd className="mt-1 font-mono text-xs tabular-nums text-[#334155]">
              {formatDisplayDateTime(enquiry.updatedAt)}
            </dd>
          </div>
        </dl>

        {/* Status selector */}
        <section className="border-b border-[#E2E8F0] py-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Enquiry status
            </h3>
            <span className="text-xs text-[#64748B]">
              {STATUS_STYLES[enquiry.status].description}
            </span>
          </div>

          <div
            className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
            role="group"
            aria-label="Update enquiry status"
          >
            {ENQUIRY_STATUSES.map((status) => {
              const active = enquiry.status === status;
              const busy = updatingStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  disabled={Boolean(updatingStatus)}
                  onClick={() => handleStatusClick(status)}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
                    active
                      ? 'border-[#0F2942] bg-[#0F2942] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{status}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Client message */}
        <section className="border-b border-[#E2E8F0] py-6">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Client message
          </h3>
          <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-[#1E293B]">
            {enquiry.message}
          </p>
        </section>

        {/* Internal follow-up notes */}
        <section className="py-6">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="drawer-internal-notes"
              className="text-sm font-semibold text-[#0F172A]"
            >
              Internal follow-up notes
            </label>
            <span className="font-mono text-xs tabular-nums text-[#64748B]">
              {notesDraft.length}/{FIELD_LIMITS.notesMax}
            </span>
          </div>
          <textarea
            id="drawer-internal-notes"
            rows={4}
            maxLength={FIELD_LIMITS.notesMax}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="Record call summaries, pricing estimates, or next steps..."
            className="mt-2.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F2942] focus:outline-none"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-[#0F766E]" aria-live="polite">
              {notesSavedNotice ? 'Notes saved to database.' : ''}
            </span>
            <button
              type="button"
              disabled={!notesDirty || savingNotes}
              onClick={handleSaveNotes}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#193C5E] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:text-[#64748B] whitespace-nowrap shrink-0"
            >
              {savingNotes && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{savingNotes ? 'Saving...' : 'Save notes'}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
        {!confirmingDelete ? (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete enquiry</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#991B1B]">
              Delete permanently?
            </span>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#B91C1C] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{deleting ? 'Deleting...' : 'Confirm'}</span>
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => setConfirmingDelete(false)}
              className="inline-flex min-h-[36px] items-center rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] items-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap shrink-0"
        >
          Done
        </button>
      </div>
    </motion.aside>
  );
}

export function EnquiryDetailDrawer({
  enquiry,
  onClose,
  onStatusChange,
  onNotesSave,
  onDelete,
}: EnquiryDetailDrawerProps) {
  useEffect(() => {
    if (!enquiry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enquiry, onClose]);

  return (
    <AnimatePresence>
      {enquiry && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-enquiry-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          <DrawerContent
            key={enquiry.id}
            enquiry={enquiry}
            onClose={onClose}
            onStatusChange={onStatusChange}
            onNotesSave={onNotesSave}
            onDelete={onDelete}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
