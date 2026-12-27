import { listEnquiries } from '@/lib/enquiries-store';
import { EnquiryWorkspace } from '@/components/enquiry-workspace';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialData = await listEnquiries({ sort: 'newest' });
  return <EnquiryWorkspace initialData={initialData} />;
}
