import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="text-7xl font-extrabold tracking-tight text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-extrabold">This seat doesn&apos;t exist</h1>
      <p className="mt-2 text-muted">The page you are looking for was moved or never existed.</p>
      <Link to="/" className="btn btn-primary mt-8">Back to Home</Link>
    </section>
  );
}
