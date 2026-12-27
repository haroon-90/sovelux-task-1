import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  Enquiry,
  EnquiryService,
  EnquirySort,
  EnquiryStatus,
  StatusCounts,
} from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'enquiries.json');

interface DatabaseFile {
  nextSequence: number;
  enquiries: Enquiry[];
}

function daysAgoIso(days: number, hoursOffset = 0): string {
  const d = new Date(Date.now() - days * 86_400_000 - hoursOffset * 3_600_000);
  return d.toISOString();
}

function buildSeedDatabase(): DatabaseFile {
  const enquiries: Enquiry[] = [
    {
      id: 'enq-seed-001',
      referenceId: 'ENQ-2026-012',
      name: 'Maya Chen',
      email: 'maya.chen@northline-logistics.example',
      service: 'Web Application Development',
      message:
        'We are replacing a set of spreadsheet trackers used by our regional dispatch coordinators with a shared web portal. Needs shipment filtering, role views, and CSV exports for roughly 35 internal staff.',
      status: 'New',
      notes: '',
      createdAt: daysAgoIso(0, 3),
      updatedAt: daysAgoIso(0, 3),
    },
    {
      id: 'enq-seed-002',
      referenceId: 'ENQ-2026-011',
      name: 'David Okafor',
      email: 'd.okafor@harborhealth.example',
      service: 'Mobile App Development',
      message:
        'Looking to build a lightweight companion app for outpatient physiotherapy patients to log daily exercise completion and receive simple reminder notifications on iOS and Android.',
      status: 'New',
      notes: '',
      createdAt: daysAgoIso(1, 2),
      updatedAt: daysAgoIso(1, 2),
    },
    {
      id: 'enq-seed-003',
      referenceId: 'ENQ-2026-010',
      name: 'Hannah Lindholm',
      email: 'hannah@fjorback-studio.example',
      service: 'UI/UX Product Design',
      message:
        'Our B2B invoicing product has grown over four years without a unified design system. We would like an audit of the onboarding and billing flows plus reusable Figma components before Q2 development.',
      status: 'In Review',
      notes: 'Design lead reviewing current screens. Prepare rough 4-week discovery estimate.',
      createdAt: daysAgoIso(2, 5),
      updatedAt: daysAgoIso(1, 4),
    },
    {
      id: 'enq-seed-004',
      referenceId: 'ENQ-2026-009',
      name: 'Tariq Al-Mansoor',
      email: 'tariq@cedarfreight.example',
      service: 'API & Backend Systems',
      message:
        'Need assistance consolidating three legacy vendor webhooks into a single reliable REST API service with request logging, retry queues, and clear OpenAPI documentation.',
      status: 'In Review',
      notes: 'Requested sample webhook payloads prior to technical scoping call.',
      createdAt: daysAgoIso(3, 1),
      updatedAt: daysAgoIso(2, 3),
    },
    {
      id: 'enq-seed-005',
      referenceId: 'ENQ-2026-008',
      name: 'Claire Beaumont',
      email: 'claire.beaumont@atelier-verre.example',
      service: 'Web Application Development',
      message:
        'Seeking a custom trade-ordering portal where interior designers can check live lead times, save project mood boards, and submit wholesale quotes to our sales desk.',
      status: 'Contacted',
      notes: 'Sent intro deck and proposed a 30-minute discovery call for Tuesday afternoon.',
      createdAt: daysAgoIso(5, 4),
      updatedAt: daysAgoIso(3, 6),
    },
    {
      id: 'enq-seed-006',
      referenceId: 'ENQ-2026-007',
      name: 'Rafael Morales',
      email: 'r.morales@solisgrid.example',
      service: 'Cloud & DevOps',
      message:
        'Our staging and production deployments are currently run manually over SSH. We want to move to containerized CI/CD with automated previews, structured logs, and uptime alerts.',
      status: 'Contacted',
      notes: 'Initial call completed. Following up with migration phase timeline.',
      createdAt: daysAgoIso(6, 2),
      updatedAt: daysAgoIso(4, 1),
    },
    {
      id: 'enq-seed-007',
      referenceId: 'ENQ-2026-006',
      name: 'Priya Nair',
      email: 'priya.nair@kintyre-labs.example',
      service: 'Technical Discovery',
      message:
        'Before committing engineering budget to a client-facing analytics module, we would like a two-week architecture review to evaluate multi-tenant database design and latency targets.',
      status: 'New',
      notes: '',
      createdAt: daysAgoIso(0, 9),
      updatedAt: daysAgoIso(0, 9),
    },
    {
      id: 'enq-seed-008',
      referenceId: 'ENQ-2026-005',
      name: 'Owen Pritchard',
      email: 'owen@breconbooks.example',
      service: 'Web Application Development',
      message:
        'We run an independent book distributor and need an internal stock lookup and purchase-order tool connected to our existing catalog CSV exports.',
      status: 'Closed',
      notes: 'Client chose to defer the build until their warehouse software renewal in autumn.',
      createdAt: daysAgoIso(11, 4),
      updatedAt: daysAgoIso(7, 2),
    },
    {
      id: 'enq-seed-009',
      referenceId: 'ENQ-2026-004',
      name: 'Nadia Kowalski',
      email: 'nadia@meadowbrook-events.example',
      service: 'UI/UX Product Design',
      message:
        'Interested in redesigning our venue booking enquiry flow so event planners can compare room capacities, floor plans, and date availability comfortably on mobile.',
      status: 'Contacted',
      notes: 'Shared portfolio examples and booked walkthrough call.',
      createdAt: daysAgoIso(9, 1),
      updatedAt: daysAgoIso(6, 5),
    },
    {
      id: 'enq-seed-010',
      referenceId: 'ENQ-2026-003',
      name: 'Samuel Boateng',
      email: 's.boateng@meridian-agri.example',
      service: 'Mobile App Development',
      message:
        'Field agronomists need an offline-friendly mobile form to record soil moisture readings, attach crop photos, and sync records back to headquarters when cellular coverage returns.',
      status: 'In Review',
      notes: 'Evaluating local-first sync constraints and photo compression requirements.',
      createdAt: daysAgoIso(8, 3),
      updatedAt: daysAgoIso(5, 2),
    },
    {
      id: 'enq-seed-011',
      referenceId: 'ENQ-2026-002',
      name: 'Elena Rostova',
      email: 'elena@verve-learning.example',
      service: 'API & Backend Systems',
      message:
        'We want to expose secure certificate verification endpoints so employers can check course completion IDs programmatically from our learning platform.',
      status: 'Closed',
      notes: 'Scoped and moved into active client engagement #PRJ-104.',
      createdAt: daysAgoIso(15, 2),
      updatedAt: daysAgoIso(10, 4),
    },
    {
      id: 'enq-seed-012',
      referenceId: 'ENQ-2026-001',
      name: 'Benji Takahashi',
      email: 'benji@kuroda-roasters.example',
      service: 'Cloud & DevOps',
      message:
        'Experiencing slow response times during morning wholesale ordering peaks. Looking for a brief cloud audit covering database indexing, caching headers, and autoscaling rules.',
      status: 'Closed',
      notes: 'Completed one-week audit and handed off prioritized recommendations.',
      createdAt: daysAgoIso(18, 6),
      updatedAt: daysAgoIso(12, 1),
    },
  ];

  return {
    nextSequence: 13,
    enquiries,
  };
}

// Simple in-process write mutex to prevent race conditions during concurrent API writes.
let writeQueue: Promise<unknown> = Promise.resolve();
let memoryFallback: DatabaseFile | null = null;

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function readDatabaseFile(): Promise<DatabaseFile> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseFile>;
    if (Array.isArray(parsed.enquiries) && typeof parsed.nextSequence === 'number') {
      return {
        nextSequence: parsed.nextSequence,
        enquiries: parsed.enquiries,
      };
    }
    throw new Error('Malformed database file');
  } catch (err: unknown) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? (err as { code?: string }).code
        : undefined;

    if (code === 'ENOENT') {
      const seed = buildSeedDatabase();
      await writeDatabaseFile(seed);
      return seed;
    }

    if (memoryFallback) {
      return memoryFallback;
    }

    const seed = buildSeedDatabase();
    memoryFallback = seed;
    return seed;
  }
}

async function writeDatabaseFile(db: DatabaseFile): Promise<void> {
  memoryFallback = db;
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${DATA_FILE}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  await fs.rename(tempPath, DATA_FILE);
}

export function computeStatusCounts(enquiries: Enquiry[]): StatusCounts {
  const counts: StatusCounts = {
    All: enquiries.length,
    New: 0,
    'In Review': 0,
    Contacted: 0,
    Closed: 0,
  };
  for (const item of enquiries) {
    if (item.status === 'New') counts.New += 1;
    else if (item.status === 'In Review') counts['In Review'] += 1;
    else if (item.status === 'Contacted') counts.Contacted += 1;
    else if (item.status === 'Closed') counts.Closed += 1;
  }
  return counts;
}

export interface ListEnquiriesParams {
  query?: string;
  service?: string;
  status?: string;
  sort?: EnquirySort;
}

export async function listEnquiries(params: ListEnquiriesParams = {}): Promise<{
  enquiries: Enquiry[];
  counts: StatusCounts;
  total: number;
}> {
  const db = await readDatabaseFile();
  const counts = computeStatusCounts(db.enquiries);

  const q = (params.query ?? '').trim().toLowerCase();
  const serviceFilter = (params.service ?? '').trim();
  const statusFilter = (params.status ?? '').trim();
  const sort: EnquirySort = params.sort ?? 'newest';

  let filtered = db.enquiries.slice();

  if (q) {
    filtered = filtered.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
    );
  }

  if (serviceFilter && serviceFilter !== 'All') {
    filtered = filtered.filter((item) => item.service === serviceFilter);
  }

  if (statusFilter && statusFilter !== 'All') {
    filtered = filtered.filter((item) => item.status === statusFilter);
  }

  filtered.sort((a, b) => {
    if (sort === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sort === 'name') {
      return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return {
    enquiries: filtered,
    counts,
    total: db.enquiries.length,
  };
}

export async function getEnquiryById(id: string): Promise<Enquiry | null> {
  const db = await readDatabaseFile();
  return db.enquiries.find((item) => item.id === id) ?? null;
}

export async function createEnquiryRecord(input: {
  name: string;
  email: string;
  service: EnquiryService;
  message: string;
}): Promise<Enquiry> {
  return enqueue(async () => {
    const db = await readDatabaseFile();
    const seq = db.nextSequence;
    const year = new Date().getFullYear();
    const now = new Date().toISOString();

    const record: Enquiry = {
      id: `enq-${crypto.randomUUID()}`,
      referenceId: `ENQ-${year}-${String(seq).padStart(3, '0')}`,
      name: input.name,
      email: input.email,
      service: input.service,
      message: input.message,
      status: 'New',
      notes: '',
      createdAt: now,
      updatedAt: now,
    };

    const nextDb: DatabaseFile = {
      nextSequence: seq + 1,
      enquiries: [record, ...db.enquiries],
    };

    await writeDatabaseFile(nextDb);
    return record;
  });
}

export async function updateEnquiryRecord(
  id: string,
  patch: { status?: EnquiryStatus; notes?: string }
): Promise<Enquiry | null> {
  return enqueue(async () => {
    const db = await readDatabaseFile();
    const index = db.enquiries.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const current = db.enquiries[index];
    const updated: Enquiry = {
      ...current,
      status: patch.status !== undefined ? patch.status : current.status,
      notes: patch.notes !== undefined ? patch.notes : current.notes,
      updatedAt: new Date().toISOString(),
    };

    const nextEnquiries = db.enquiries.slice();
    nextEnquiries[index] = updated;

    await writeDatabaseFile({
      nextSequence: db.nextSequence,
      enquiries: nextEnquiries,
    });

    return updated;
  });
}

export async function deleteEnquiryRecord(id: string): Promise<boolean> {
  return enqueue(async () => {
    const db = await readDatabaseFile();
    const nextEnquiries = db.enquiries.filter((item) => item.id !== id);
    if (nextEnquiries.length === db.enquiries.length) return false;

    await writeDatabaseFile({
      nextSequence: db.nextSequence,
      enquiries: nextEnquiries,
    });

    return true;
  });
}
