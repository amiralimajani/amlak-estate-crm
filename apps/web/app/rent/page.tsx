import { redirect } from 'next/navigation';

export default function RentPage() {
  redirect('/properties?dealType=rent_full');
}