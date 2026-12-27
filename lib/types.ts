export const ENQUIRY_STATUSES = [
  'New',
  'In Review',
  'Contacted',
  'Closed',
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_SERVICES = [
  'Web Application Development',
  'Mobile App Development',
  'UI/UX Product Design',
  'API & Backend Systems',
  'Cloud & DevOps',
  'Technical Discovery',
] as const;

export type EnquiryService = (typeof ENQUIRY_SERVICES)[number];

export type EnquirySort = 'newest' | 'oldest' | 'name';

export interface Enquiry {
  id: string;
  referenceId: string;
  name: string;
  email: string;
  service: EnquiryService;
  message: string;
  status: EnquiryStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnquiryInput {
  name: string;
  email: string;
  service: string;
  message: string;
}

export interface UpdateEnquiryInput {
  status?: string;
  notes?: string;
}

export interface StatusCounts {
  All: number;
  New: number;
  'In Review': number;
  Contacted: number;
  Closed: number;
}

export interface EnquiriesResponse {
  enquiries: Enquiry[];
  counts: StatusCounts;
  total: number;
}

export interface EnquiryFieldErrors {
  name?: string;
  email?: string;
  service?: string;
  message?: string;
}

export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 150,
  messageMin: 10,
  messageMax: 2000,
  notesMax: 1500,
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const STATUS_STYLES: Record<
  EnquiryStatus,
  { text: string; bar: string; description: string; softBg: string }
> = {
  New: {
    text: 'text-[#1D4ED8]',
    bar: 'bg-[#1D4ED8]',
    description: 'Received and awaiting initial review',
    softBg: 'bg-[#EFF6FF]',
  },
  'In Review': {
    text: 'text-[#B45309]',
    bar: 'bg-[#D97706]',
    description: 'Being scoped by the delivery team',
    softBg: 'bg-[#FFFBEB]',
  },
  Contacted: {
    text: 'text-[#0F766E]',
    bar: 'bg-[#0F766E]',
    description: 'Initial reply or call scheduled with client',
    softBg: 'bg-[#F0FDFA]',
  },
  Closed: {
    text: 'text-[#475569]',
    bar: 'bg-[#64748B]',
    description: 'Completed, onboarded, or archived',
    softBg: 'bg-[#F1F5F9]',
  },
};

export const SERVICE_DETAILS: Record<EnquiryService, string> = {
  'Web Application Development':
    'Custom portals, SaaS platforms, dashboards, and internal tools',
  'Mobile App Development':
    'iOS and Android apps built with modern cross-platform stacks',
  'UI/UX Product Design':
    'User research, wireframes, design systems, and clickable prototypes',
  'API & Backend Systems':
    'REST/GraphQL services, database architecture, and integrations',
  'Cloud & DevOps':
    'Deployment pipelines, observability, scaling, and cost optimization',
  'Technical Discovery':
    'Architecture audits, feasibility studies, and product roadmapping',
};

export function isValidStatus(value: unknown): value is EnquiryStatus {
  return (
    typeof value === 'string' &&
    (ENQUIRY_STATUSES as readonly string[]).includes(value)
  );
}

export function isValidService(value: unknown): value is EnquiryService {
  return (
    typeof value === 'string' &&
    (ENQUIRY_SERVICES as readonly string[]).includes(value)
  );
}

export function validateCreateEnquiry(raw: Partial<CreateEnquiryInput>): {
  valid: boolean;
  errors: EnquiryFieldErrors;
  sanitized?: {
    name: string;
    email: string;
    service: EnquiryService;
    message: string;
  };
} {
  const errors: EnquiryFieldErrors = {};

  const name = typeof raw.name === 'string' ? raw.name.trim().replace(/\s+/g, ' ') : '';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const service = typeof raw.service === 'string' ? raw.service.trim() : '';
  const message = typeof raw.message === 'string' ? raw.message.trim() : '';

  if (!name) {
    errors.name = 'Please enter your full name.';
  } else if (name.length < FIELD_LIMITS.nameMin) {
    errors.name = `Name must be at least ${FIELD_LIMITS.nameMin} characters.`;
  } else if (name.length > FIELD_LIMITS.nameMax) {
    errors.name = `Name must be ${FIELD_LIMITS.nameMax} characters or fewer.`;
  }

  if (!email) {
    errors.email = 'Please enter a valid email address.';
  } else if (email.length > FIELD_LIMITS.emailMax) {
    errors.email = `Email must be ${FIELD_LIMITS.emailMax} characters or fewer.`;
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a complete email address (e.g., name@company.com).';
  }

  if (!service) {
    errors.service = 'Please select the service you are interested in.';
  } else if (!isValidService(service)) {
    errors.service = 'Selected service is not valid. Please choose from the list.';
  }

  if (!message) {
    errors.message = 'Please share a brief overview of your project or question.';
  } else if (message.length < FIELD_LIMITS.messageMin) {
    errors.message = `Please write at least ${FIELD_LIMITS.messageMin} characters so we have enough context.`;
  } else if (message.length > FIELD_LIMITS.messageMax) {
    errors.message = `Message must be ${FIELD_LIMITS.messageMax} characters or fewer.`;
  }

  const valid = Object.keys(errors).length === 0;
  if (!valid) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      name,
      email,
      service: service as EnquiryService,
      message,
    },
  };
}

export function formatDisplayDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDisplayDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeAge(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1d ago';
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatDisplayDate(iso);
}

/**
 * Escapes CSV cells safely, including formula-injection mitigation.
 */
export function escapeCsvCell(value: string): string {
  const needsPrefix = /^[=+\-@\t\r]/.test(value);
  const safe = needsPrefix ? `'${value}` : value;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}
