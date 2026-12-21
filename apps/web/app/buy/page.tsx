import { redirect } from 'next/navigation';

export default function BuyPage() {
  redirect('/properties?dealType=sale');
}