'use client';

import { ChevronRight, Inbox, Plus, RotateCcw } from 'lucide-react';
import {
  STATUS_STYLES,
  formatDisplayDate,
  formatRelativeAge,
  type Enquiry,
} from '@/lib/types';

interface EnquiryTableProps {
  enquiries: Enquiry[];
  loading: boolean;
  hasActiveFilters: boolean;
  selectedId: string | null;
  onSelect: (enquiry: Enquiry) => void;
  onClearFilters: () => void;
  onCreateNew: () => void;
}

export function EnquiryTable({
  enquiries,
  loading,
  hasActiveFilters,
  selectedId,
  onSelect,
  onClearFilters,
  onCreateNew,
}: EnquiryTableProps) {
  if (loading) {
    return (
      <div
        className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
        aria-busy="true"
        aria-label="Loading enquiries"
      >
        <div className="hidden border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-xs font-medium text-[#64748B] md:grid md:grid-cols-[120px_minmax(0,1.4fr)_minmax(0,1.2fr)_140px_110px_28px] md:gap-4">
          <span>Reference</span>
          <span>Client</span>
          <span>Service</span>
          <span>Submitted</span>
          <span>Status</span>
          <span className="sr-only">Open</span>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 px-5 py-4 md:grid md:grid-cols-[120px_minmax(0,1.4fr)_minmax(0,1.2fr)_140px_110px_28px] md:items-center md:gap-4"
            >
              <div className="h-3.5 w-24 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="space-y-1.5">
                <div className="h-4 w-36 animate-pulse rounded bg-[#E2E8F0]" />
                <div className="h-3 w-48 animate-pulse rounded bg-[#F1F5F9]" />
              </div>
              <div className="h-3.5 w-40 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="h-3.5 w-20 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="h-3.5 w-16 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="hidden h-4 w-4 animate-pulse rounded bg-[#F1F5F9] md:block" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (enquiries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-16 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#475569]">
          <Inbox className="h-5 w-5" />
        </div>
        <h3 className="mt-4 font-display text-base font-semibold text-[#0F172A]">
          {hasActiveFilters
            ? 'No enquiries match your current filters'
            : 'No enquiries recorded yet'}
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
          {hasActiveFilters
            ? 'Try widening your search query or resetting the service and status filters.'
            : 'Submit your first client enquiry to begin tracking requests through review and follow-up.'}
        </p>
        <div className="mt-6 flex items-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear filters</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#193C5E] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Submit Enquiry</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
              <th scope="col" className="py-3 pl-5 pr-3 whitespace-nowrap">
                Reference
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Client
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Service
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Submitted
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Status
              </th>
              <th scope="col" className="py-3 pl-2 pr-5 text-right w-10">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {enquiries.map((enquiry) => {
              const isSelected = selectedId === enquiry.id;
              return (
                <tr
                  key={enquiry.id}
                  onClick={() => onSelect(enquiry)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(enquiry);
                    }
                  }}
                  aria-label={`Open enquiry ${enquiry.referenceId} from ${enquiry.name}`}
                  className={`group cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#EFF6FF]/60' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <td className="py-3.5 pl-5 pr-3 align-middle">
                    <span className="font-mono text-xs tabular-nums text-[#475569]">
                      {enquiry.referenceId}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 align-middle">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A] group-hover:text-[#0F2942]">
                        {enquiry.name}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">
                        {enquiry.email}
                      </p>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 align-middle">
                    <span className="text-sm text-[#334155]">
                      {enquiry.service}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                    <div className="text-xs tabular-nums text-[#334155]">
                      {formatDisplayDate(enquiry.createdAt)}
                    </div>
                    <div className="text-[11px] text-[#94A3B8]">
                      {formatRelativeAge(enquiry.createdAt)}
                    </div>
                  </td>
                  <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${STATUS_STYLES[enquiry.status].text}`}
                    >
                      {enquiry.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-2 pr-5 text-right align-middle">
                    <ChevronRight className="ml-auto h-4 w-4 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#475569]" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <ul className="divide-y divide-[#E2E8F0] md:hidden">
        {enquiries.map((enquiry) => (
          <li key={enquiry.id}>
            <button
              type="button"
              onClick={() => onSelect(enquiry)}
              className="flex w-full items-start justify-between gap-3 px-4 py-4 text-left transition-colors active:bg-[#F1F5F9]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="font-mono tabular-nums text-[#475569]">
                    {enquiry.referenceId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatDisplayDate(enquiry.createdAt)}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-semibold text-[#0F172A]">
                  {enquiry.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#475569]">
                  <span>{enquiry.service}</span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${STATUS_STYLES[enquiry.status].text}`}
                  >
                    {enquiry.status}
                  </span>
                </div>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#94A3B8]" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
