import Link from 'next/link';
import Shell from '../components/Shell';

export default function NotFound() {
  return (
    <Shell>
      <div className="missing">
        <h1>Page not found</h1>
        <Link href="/">Go to the instruments</Link>
      </div>
    </Shell>
  );
}
