import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="mx-auto max-w-xl card text-center">
    <p className="text-sm uppercase tracking-[0.3em] text-cyan-600">404</p>
    <h1 className="mt-4 font-display text-4xl font-bold">Page not found</h1>
    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">The page you are looking for does not exist or may have moved.</p>
    <Link to="/" className="btn-primary mt-6">
      Return Home
    </Link>
  </div>
);

export default NotFoundPage;
