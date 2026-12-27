import { NextRequest, NextResponse } from 'next/server';
import {
  deleteEnquiryRecord,
  getEnquiryById,
  updateEnquiryRecord,
} from '@/lib/enquiries-store';
import { FIELD_LIMITS, isValidStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

function isValidRecordId(id: string): boolean {
  return ID_PATTERN.test(id);
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidRecordId(id)) {
      return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
    }

    const enquiry = await getEnquiryById(id);
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return NextResponse.json({ enquiry }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch enquiry:', error);
    return NextResponse.json(
      { error: 'Unable to load this enquiry right now. Please try again.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidRecordId(id)) {
      return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request body.' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { error: 'Invalid update payload.' },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;
    const patch: { status?: (typeof import('@/lib/types').ENQUIRY_STATUSES)[number]; notes?: string } = {};

    if ('status' in payload) {
      if (!isValidStatus(payload.status)) {
        return NextResponse.json(
          { error: 'Invalid status. Choose New, In Review, Contacted, or Closed.' },
          { status: 400 }
        );
      }
      patch.status = payload.status;
    }

    if ('notes' in payload) {
      if (typeof payload.notes !== 'string') {
        return NextResponse.json(
          { error: 'Notes must be plain text.' },
          { status: 400 }
        );
      }
      if (payload.notes.length > FIELD_LIMITS.notesMax) {
        return NextResponse.json(
          { error: `Notes must be ${FIELD_LIMITS.notesMax} characters or fewer.` },
          { status: 400 }
        );
      }
      patch.notes = payload.notes.trim();
    }

    if (patch.status === undefined && patch.notes === undefined) {
      return NextResponse.json(
        { error: 'No valid fields provided to update.' },
        { status: 400 }
      );
    }

    const updated = await updateEnquiryRecord(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return NextResponse.json({ enquiry: updated }, { status: 200 });
  } catch (error) {
    console.error('Failed to update enquiry:', error);
    return NextResponse.json(
      { error: 'Unable to save your changes right now. Please try again.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidRecordId(id)) {
      return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
    }

    const deleted = await deleteEnquiryRecord(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error('Failed to delete enquiry:', error);
    return NextResponse.json(
      { error: 'Unable to delete this enquiry right now. Please try again.' },
      { status: 500 }
    );
  }
}
