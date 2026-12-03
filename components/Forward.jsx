'use client';
import { useEffect } from 'react';
import Link from 'next/link';

// The sign-in and sign-up addresses lead to the shared account page at pavan.website, which also
// explains how Pipewell works without an account. (public/_redirects does the same on the server.)
const ACCOUNT = 'https://pavan.website/account?return=';

export default function Forward() {
  useEffect(() => { location.replace(ACCOUNT + encodeURIComponent(location.origin + '/')); }, []);
  return (
    <div className="missing">
      <p>Signing in is optional. Pipewell works the same without it.</p>
      <Link href="/">Go to the instruments</Link>
    </div>
  );
}
