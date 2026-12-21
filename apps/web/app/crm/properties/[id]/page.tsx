import { redirect } from 'next/navigation';
import { apiGet, requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { PropertyEditor } from '@/components/PropertyEditor';
import type { AmenityOption, PropertyDetail, RegionOption } from '@/lib/property';

export const dynamic = 'force-dynamic';

export default async function CrmPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  const { id } = await params;
  const [property, regions, amenities] = await Promise.all([
    apiGet<PropertyDetail>(`/properties/${id}`),
    apiGet<RegionOption[]>('/regions'),
    apiGet<AmenityOption[]>('/amenities'),
  ]);

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/properties">
      <PropertyEditor
        property={property}
        regions={regions}
        amenities={amenities}
        basePath="/crm/properties"
      />
    </Shell>
  );
}
