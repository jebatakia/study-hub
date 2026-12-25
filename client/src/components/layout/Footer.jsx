import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted">
        <p>© {new Date().getFullYear()} StudyHub · Smart Study Room &amp; Seat Finder</p>
        <div className="flex gap-5">
          <Link to="/" className="hover:text-ink">Find spaces</Link>
          <a href="mailto:support@studyhub.com" className="hover:text-ink">Help</a>
          <a href="mailto:hello@studyhub.com" className="hover:text-ink">Contact</a>
        </div>
      </div>
    </footer>
  );
}
