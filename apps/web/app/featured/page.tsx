import { redirect } from 'next/navigation';

export default function FeaturedPage() {
  redirect('/properties?featured=true');
}