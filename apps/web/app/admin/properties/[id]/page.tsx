import { apiGet, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { PropertyEditor } from '@/components/PropertyEditor';
import type { AmenityOption, PropertyDetail, RegionOption } from '@/lib/property';

export const dynamic = 'force-dynamic';

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireProfile();
  const { id } = await params;

  const [property, regions, amenities, agents] = await Promise.all([
    apiGet<PropertyDetail>(`/properties/${id}`),
    apiGet<RegionOption[]>('/regions'),
    apiGet<AmenityOption[]>('/amenities'),
    apiGet<{ id: string; fullName: string; office: { id: string; name: string } | null }[]>('/agents').catch(() => []),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/properties')} active="/admin/properties">
      <PropertyEditor property={property} regions={regions} amenities={amenities} agents={agents} />
    </Shell>
  );
}
