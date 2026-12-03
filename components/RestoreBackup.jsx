'use client';
import { useEffect, useState } from 'react';
import { hasBackup, restore, sync } from '../lib/account';

// Shown only on a browser that took an account's settings and kept its own as a backup.
export default function RestoreBackup() {
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { setShow(hasBackup()); }, []);
  if (!show) return null;
  return (
    <p role="status">
      {done ? 'Earlier settings restored.' : (
        <>This browser kept its own settings from before it took your synced ones. Restoring them also replaces the Pipewell settings in your account.{' '}
          <button type="button" className="link" onClick={async () => { restore(); await sync(); setDone(true); }}>Restore them</button></>
      )}
    </p>
  );
}
