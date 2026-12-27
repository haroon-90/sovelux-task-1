'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Download,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  ENQUIRY_SERVICES,
  ENQUIRY_STATUSES,
  escapeCsvCell,
  type EnquiriesResponse,
  type Enquiry,
  type EnquiryService,
  type EnquirySort,
  type EnquiryStatus,
  type StatusCounts,
} from '@/lib/types';
import { EnquiryTable } from './enquiry-table';
import { EnquiryDetailDrawer } from './enquiry-detail-drawer';
import { EnquiryForm } from './enquiry-form';
import { OverviewPanel } from './overview-panel';

type ActiveView = 'enquiries' | 'submit' | 'overview';
type StatusFilter = 'All' | EnquiryStatus;

interface ToastMessage {
  kind: 'success' | 'error';
  text: string;
}

interface EnquiryWorkspaceProps {
  initialData: EnquiriesResponse;
}

const STATUS_TABS: StatusFilter[] = ['All', ...ENQUIRY_STATUSES];

export function EnquiryWorkspace({ initialData }: EnquiryWorkspaceProps) {
  const [view, setView] = useState<ActiveView>('enquiries');
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialData.enquiries);
  const [allSnapshot, setAllSnapshot] = useState<Enquiry[]>(
    initialData.enquiries
  );
  const [counts, setCounts] = useState<StatusCounts>(initialData.counts);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<EnquirySort>('newest');

  // Detail drawer & feedback
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [formKey, setFormKey] = useState(0);

  const firstRender = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((kind: ToastMessage['kind'], text: string) => {
    setToast({ kind, text });
  }, []);

  const refreshAllSnapshot = useCallback(async () => {
    try {
      const res = await fetch('/api/enquiries', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as EnquiriesResponse;
      setAllSnapshot(data.enquiries);
      setCounts(data.counts);
    } catch {
      // Non-fatal background refresh.
    }
  }, []);

  const fetchFiltered = useCallback(
    async (opts?: {
      q?: string;
      status?: StatusFilter;
      service?: string;
      sort?: EnquirySort;
      silent?: boolean;
    }) => {
      const q = opts?.q ?? debouncedQuery;
      const status = opts?.status ?? statusFilter;
      const service = opts?.service ?? serviceFilter;
      const sort = opts?.sort ?? sortBy;

      if (!opts?.silent) setLoading(true);
      setFetchError(null);

      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (status !== 'All') params.set('status', status);
        if (service !== 'All') params.set('service', service);
        if (sort !== 'newest') params.set('sort', sort);

        const qs = params.toString();
        const url = qs ? `/api/enquiries?${qs}` : '/api/enquiries';
        const res = await fetch(url, { cache: 'no-store' });
        const payload = (await res.json().catch(() => null)) as
          | (EnquiriesResponse & { error?: string })
          | null;

        if (!res.ok || !payload) {
          throw new Error(
            payload?.error ??
              'Could not load enquiries. Please try refreshing.'
          );
        }

        setEnquiries(payload.enquiries);
        setCounts(payload.counts);

        if (!q && status === 'All' && service === 'All') {
          setAllSnapshot(payload.enquiries);
        }
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : 'Unable to reach the server right now.'
        );
      } finally {
        if (!opts?.silent) setLoading(false);
      }
    },
    [debouncedQuery, statusFilter, serviceFilter, sortBy]
  );

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    void fetchFiltered();
  }, [debouncedQuery, statusFilter, serviceFilter, sortBy, fetchFiltered]);

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setStatusFilter('All');
    setServiceFilter('All');
    setSortBy('newest');
  };

  const hasActiveFilters =
    Boolean(debouncedQuery) ||
    statusFilter !== 'All' ||
    serviceFilter !== 'All';

  const handleOpenNewForm = () => {
    setSelectedEnquiry(null);
    setFormKey((k) => k + 1);
    setView('submit');
  };

  const handleFormSuccess = (created: Enquiry) => {
    showToast('success', `Saved enquiry ${created.referenceId}.`);
    void refreshAllSnapshot();
    void fetchFiltered({ silent: true });
  };

  const handleViewAfterSubmit = (created: Enquiry) => {
    setView('enquiries');
    setSearchInput('');
    setDebouncedQuery('');
    setStatusFilter('All');
    setServiceFilter('All');
    setSortBy('newest');
    setSelectedEnquiry(created);
    void fetchFiltered({ q: '', status: 'All', service: 'All', sort: 'newest', silent: true });
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });

    const payload = (await res.json().catch(() => null)) as {
      enquiry?: Enquiry;
      error?: string;
    } | null;

    if (!res.ok || !payload?.enquiry) {
      throw new Error(
        payload?.error ?? 'Failed to update status. Please try again.'
      );
    }

    const updated = payload.enquiry;
    setSelectedEnquiry((prev) => (prev?.id === id ? updated : prev));
    setAllSnapshot((prev) => prev.map((e) => (e.id === id ? updated : e)));
    showToast('success', `${updated.referenceId} marked as ${updated.status}.`);
    await fetchFiltered({ silent: true });
  };

  const handleNotesSave = async (id: string, notes: string) => {
    const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    });

    const payload = (await res.json().catch(() => null)) as {
      enquiry?: Enquiry;
      error?: string;
    } | null;

    if (!res.ok || !payload?.enquiry) {
      throw new Error(
        payload?.error ?? 'Failed to save notes. Please try again.'
      );
    }

    const updated = payload.enquiry;
    setSelectedEnquiry((prev) => (prev?.id === id ? updated : prev));
    setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
    setAllSnapshot((prev) => prev.map((e) => (e.id === id ? updated : e)));
  };

  const handleDelete = async (id: string) => {
    const targetRef = selectedEnquiry?.referenceId ?? 'Enquiry';
    const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    const payload = (await res.json().catch(() => null)) as {
      deleted?: boolean;
      error?: string;
    } | null;

    if (!res.ok) {
      throw new Error(
        payload?.error ?? 'Failed to delete enquiry. Please try again.'
      );
    }

    setSelectedEnquiry(null);
    setAllSnapshot((prev) => prev.filter((e) => e.id !== id));
    showToast('success', `${targetRef} deleted.`);
    await fetchFiltered({ silent: true });
  };

  const handleExportCsv = () => {
    if (enquiries.length === 0) {
      showToast('error', 'No enquiries to export for the current filters.');
      return;
    }

    const header = [
      'Reference ID',
      'Name',
      'Email',
      'Service',
      'Status',
      'Submitted Date',
      'Updated Date',
      'Message',
      'Notes',
    ];

    const rows = enquiries.map((item) =>
      [
        item.referenceId,
        item.name,
        item.email,
        item.service,
        item.status,
        item.createdAt,
        item.updatedAt,
        item.message,
        item.notes ?? '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csvContent = [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateSlug = new Date().toISOString().slice(0, 10);
    link.download = `corbel-enquiries-${dateSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('success', `Exported ${enquiries.length} enquiries to CSV.`);
  };

  const jumpToStatusFilter = (status: EnquiryStatus) => {
    setStatusFilter(status);
    setServiceFilter('All');
    setSearchInput('');
    setDebouncedQuery('');
    setView('enquiries');
  };

  const jumpToServiceFilter = (service: EnquiryService) => {
    setServiceFilter(service);
    setStatusFilter('All');
    setSearchInput('');
    setDebouncedQuery('');
    setView('enquiries');
  };

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'enquiries', label: 'Enquiries' },
    { id: 'submit', label: 'Submit Enquiry' },
    { id: 'overview', label: 'Overview' },
  ];

  const openTotal = counts.New + counts['In Review'];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA]">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (Single-line text links) — Zone 3 (1 primary CTA) */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setView('enquiries')}
            className="font-display text-lg font-bold tracking-tight text-[#0F2942] whitespace-nowrap shrink-0"
          >
            Corbel Software
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#0F172A]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="active-nav-underline"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#0F2942]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleOpenNewForm}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#193C5E] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Enquiry</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Mobile navigation strip (in document flow, not sticky) */}
        <nav
          aria-label="Mobile navigation"
          className="mb-6 flex items-center gap-1 rounded-lg bg-[#E9EEF4] p-1 md:hidden"
        >
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Page Heading */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px] [text-wrap:balance]">
              {view === 'enquiries' && 'Client Enquiries'}
              {view === 'submit' && 'Submit an Enquiry'}
              {view === 'overview' && 'Enquiry Overview'}
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              {view === 'enquiries' &&
                'Review incoming service requests, filter by status or service, and track follow-ups.'}
              {view === 'submit' &&
                'Record a new client project request directly into the database.'}
              {view === 'overview' &&
                'Live breakdown of enquiry volume by status and service category.'}
            </p>
          </div>

          {view === 'enquiries' && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[38px] items-center justify-center gap-2 self-start rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] sm:self-auto whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {/* Toast notice */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              role={toast.kind === 'error' ? 'alert' : 'status'}
              className={`mb-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
                toast.kind === 'success'
                  ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#115E59]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.kind === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss message"
                className="rounded p-1 opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active View */}
        <AnimatePresence mode="wait">
          {view === 'enquiries' && (
            <motion.div
              key="view-enquiries"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              {/* Clean single-row summary strip */}
              <div className="grid grid-cols-2 divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="px-5 py-4">
                  <p className="text-xs font-medium text-[#64748B]">
                    Total enquiries
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                    {counts.All}
                  </p>
                </div>
                <div className="border-l border-[#E2E8F0] px-5 py-4 sm:border-l-0">
                  <p className="text-xs font-medium text-[#64748B]">
                    New awaiting review
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1D4ED8]">
                    {counts.New}
                  </p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs font-medium text-[#64748B]">
                    Open queue
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#B45309]">
                    {openTotal}
                  </p>
                </div>
                <div className="border-l border-[#E2E8F0] px-5 py-4 sm:border-l-0">
                  <p className="text-xs font-medium text-[#64748B]">
                    Contacted &amp; closed
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F766E]">
                    {counts.Contacted + counts.Closed}
                  </p>
                </div>
              </div>

              {/* Filter Toolbar */}
              <div className="space-y-3">
                {/* Status Segmented Tabs */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div
                    className="flex overflow-x-auto rounded-lg bg-[#E9EEF4] p-1"
                    role="tablist"
                    aria-label="Filter enquiries by status"
                  >
                    {STATUS_TABS.map((status) => {
                      const active = statusFilter === status;
                      const count = counts[status];
                      return (
                        <button
                          key={status}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setStatusFilter(status)}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-white text-[#0F172A] shadow-xs'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          <span>{status}</span>
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              active ? 'text-[#475569]' : 'text-[#64748B]'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Search + Service + Sort */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative flex-1 sm:w-64 sm:flex-initial">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                      />
                      <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search name, email, ID..."
                        aria-label="Search enquiries"
                        className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-8 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F2942] focus:outline-none"
                      />
                      {searchInput && (
                        <button
                          type="button"
                          onClick={() => setSearchInput('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#94A3B8] hover:text-[#475569]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <select
                        value={serviceFilter}
                        onChange={(e) => setServiceFilter(e.target.value)}
                        aria-label="Filter by service"
                        className="h-10 w-full appearance-none rounded-lg border border-[#CBD5E1] bg-white pl-3 pr-8 text-xs font-medium text-[#334155] transition-colors focus:border-[#0F2942] focus:outline-none sm:w-48"
                      >
                        <option value="All">All services</option>
                        {ENQUIRY_SERVICES.map((svc) => (
                          <option key={svc} value={svc}>
                            {svc}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                      />
                    </div>

                    <div className="relative">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as EnquirySort)}
                        aria-label="Sort enquiries"
                        className="h-10 w-full appearance-none rounded-lg border border-[#CBD5E1] bg-white pl-3 pr-8 text-xs font-medium text-[#334155] transition-colors focus:border-[#0F2942] focus:outline-none sm:w-36"
                      >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="name">Name (A–Z)</option>
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                      />
                    </div>
                  </div>
                </div>

                {/* Active result caption */}
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="tabular-nums">
                    Showing {enquiries.length} of {counts.All} enquiries
                    {debouncedQuery ? ` matching "${debouncedQuery}"` : ''}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="font-medium text-[#0F2942] hover:underline"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </div>

              {/* Error banner */}
              {fetchError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{fetchError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void fetchFiltered()}
                    className="rounded-md border border-[#FCA5A5] bg-white px-3 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Enquiry Table / Cards */}
              <EnquiryTable
                enquiries={enquiries}
                loading={loading}
                hasActiveFilters={hasActiveFilters}
                selectedId={selectedEnquiry?.id ?? null}
                onSelect={(item) => setSelectedEnquiry(item)}
                onClearFilters={handleClearFilters}
                onCreateNew={handleOpenNewForm}
              />
            </motion.div>
          )}

          {view === 'submit' && (
            <motion.div
              key="view-submit"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <EnquiryForm
                key={formKey}
                onSuccess={handleFormSuccess}
                onViewEnquiry={handleViewAfterSubmit}
              />
            </motion.div>
          )}

          {view === 'overview' && (
            <motion.div
              key="view-overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <OverviewPanel
                allEnquiries={allSnapshot}
                counts={counts}
                onFilterByStatus={jumpToStatusFilter}
                onFilterByService={jumpToServiceFilter}
                onSelectEnquiry={(item) => {
                  setSelectedEnquiry(item);
                }}
                onOpenForm={handleOpenNewForm}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="mt-12 border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Corbel Software · Client Enquiry Management</span>
          <span>Sample enquiries use fictional contact details only.</span>
        </div>
      </footer>

      {/* Detail Slide-Over Drawer */}
      <EnquiryDetailDrawer
        enquiry={selectedEnquiry}
        onClose={() => setSelectedEnquiry(null)}
        onStatusChange={handleStatusChange}
        onNotesSave={handleNotesSave}
        onDelete={handleDelete}
      />
    </div>
  );
}
