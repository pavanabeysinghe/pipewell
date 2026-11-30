'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Shell from '../../components/Shell';
import Player from '../../components/Player';

function Chosen() {
  const id = useSearchParams().get('organ') || 'timber-hall';
  return <Player key={id} id={id} />;
}

export default function Page() {
  return (
    <Shell>
      <Suspense fallback={null}><Chosen /></Suspense>
    </Shell>
  );
}
