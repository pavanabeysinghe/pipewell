'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Old sign-in and sign-up addresses lead to the start page.
export default function Forward() {
  const router = useRouter();
  useEffect(() => router.replace('/'), [router]);
  return (
    <div className="missing">
      <p>No sign-in needed.</p>
      <Link href="/">Go to the instruments</Link>
    </div>
  );
}
