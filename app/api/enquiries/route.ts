import { NextRequest, NextResponse } from 'next/server';
import {
  createEnquiryRecord,
  listEnquiries,
} from '@/lib/enquiries-store';
import {
  validateCreateEnquiry,
  type EnquirySort,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

const VALID_SORTS = new Set<EnquirySort>(['newest', 'oldest', 'name']);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') ?? '';
    const service = searchParams.get('service') ?? 'All';
    const status = searchParams.get('status') ?? 'All';
    const rawSort = searchParams.get('sort') ?? 'newest';
    const sort: EnquirySort = VALID_SORTS.has(rawSort as EnquirySort)
      ? (rawSort as EnquirySort)
      : 'newest';

    const result = await listEnquiries({ query, service, status, sort });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Failed to list enquiries:', error);
    return NextResponse.json(
      {
        error:
          'We could not load enquiries from the database right now. Please try refreshing.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request format. Please submit the form again.' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { error: 'Invalid enquiry payload.' },
        { status: 400 }
      );
    }

    const record = body as Record<string, unknown>;
    const validation = validateCreateEnquiry({
      name: typeof record.name === 'string' ? record.name : '',
      email: typeof record.email === 'string' ? record.email : '',
      service: typeof record.service === 'string' ? record.service : '',
      message: typeof record.message === 'string' ? record.message : '',
    });

    if (!validation.valid || !validation.sanitized) {
      return NextResponse.json(
        {
          error: 'Please review the highlighted fields and try again.',
          fieldErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiryRecord(validation.sanitized);
    return NextResponse.json(
      {
        enquiry,
        message: 'Enquiry saved successfully.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create enquiry:', error);
    return NextResponse.json(
      {
        error:
          'We could not save your enquiry due to a server error. Please try again in a moment.',
      },
      { status: 500 }
    );
  }
}
