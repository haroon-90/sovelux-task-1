'use client';

import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  ENQUIRY_SERVICES,
  ENQUIRY_STATUSES,
  STATUS_STYLES,
  formatDisplayDate,
  formatRelativeAge,
  type Enquiry,
  type EnquiryService,
  type EnquiryStatus,
  type StatusCounts,
} from '@/lib/types';

interface OverviewPanelProps {
  allEnquiries: Enquiry[];
  counts: StatusCounts;
  onFilterByStatus: (status: EnquiryStatus) => void;
  onFilterByService: (service: EnquiryService) => void;
  onSelectEnquiry: (enquiry: Enquiry) => void;
  onOpenForm: () => void;
}

export function OverviewPanel({
  allEnquiries,
  counts,
  onFilterByStatus,
  onFilterByService,
  onSelectEnquiry,
  onOpenForm,
}: OverviewPanelProps) {
  const total = counts.All;

  const serviceBreakdown = ENQUIRY_SERVICES.map((service) => {
    const count = allEnquiries.filter((e) => e.service === service).length;
    return {
      service,
      count,
      share: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  }).sort((a, b) => b.count - a.count);

  const awaitingQueue = allEnquiries
    .filter((e) => e.status === 'New' || e.status === 'In Review')
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top two-column breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Status breakdown */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              By status
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#64748B]">
              {total} total
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {ENQUIRY_STATUSES.map((status) => {
              const value = counts[status];
              const pct = total > 0 ? Math.round((value / total) * 100) : 0;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onFilterByStatus(status)}
                  className="group block w-full text-left"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className={`text-sm font-medium group-hover:underline ${STATUS_STYLES[status].text}`}
                    >
                      {status}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#475569]">
                      {value}{' '}
                      <span className="text-[#94A3B8]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${STATUS_STYLES[status].bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Service breakdown */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              By service
            </h2>
            <span className="text-xs text-[#64748B]">Click to filter</span>
          </div>

          <ul className="mt-2 divide-y divide-[#E2E8F0]">
            {serviceBreakdown.map(({ service, count, share }) => (
              <li key={service}>
                <button
                  type="button"
                  onClick={() => onFilterByService(service)}
                  className="group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-[#0F2942]"
                >
                  <span className="truncate text-sm text-[#1E293B] group-hover:text-[#0F2942] group-hover:underline">
                    {service}
                  </span>
                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-[#F1F5F9] sm:block">
                      <div
                        className="h-full rounded-full bg-[#0F2942]"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-xs font-medium tabular-nums text-[#0F172A]">
                      {count}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Follow-up queue */}
      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Awaiting reply
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Oldest enquiries currently marked New or In Review.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onFilterByStatus('New')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap shrink-0"
          >
            <span>View all new</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {awaitingQueue.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-[#475569]">
              All open enquiries have been contacted or closed.
            </p>
            <button
              type="button"
              onClick={onOpenForm}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#193C5E]"
            >
              Submit Enquiry
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E8F0]">
            {awaitingQueue.map((enquiry) => (
              <li key={enquiry.id}>
                <button
                  type="button"
                  onClick={() => onSelectEnquiry(enquiry)}
                  className="group flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left transition-colors hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {enquiry.name}
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">
                        ·
                      </span>
                      <span className="text-xs text-[#475569]">
                        {enquiry.service}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#64748B]">
                      {enquiry.message}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="hidden text-right sm:block">
                      <p
                        className={`text-xs font-semibold ${STATUS_STYLES[enquiry.status].text}`}
                      >
                        {enquiry.status}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
                        {formatDisplayDate(enquiry.createdAt)} ·{' '}
                        {formatRelativeAge(enquiry.createdAt)}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#475569]" />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
