import { Link } from 'react-router-dom';

export function StubPage({ title, note }: { title: string; note?: string }) {
  return (
    <div className="page-shell">
      <div className="state-card">
        <div className="title">{title}</div>
        <div className="sub">{note ?? 'This page is under construction.'}</div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="page-shell">
      <div className="state-card">
        <div className="title">Page not found</div>
        <div className="sub">
          Nothing lives at this route. <Link to="/">Back to search</Link>.
        </div>
      </div>
    </div>
  );
}
