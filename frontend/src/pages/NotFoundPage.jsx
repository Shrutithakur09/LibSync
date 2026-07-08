import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-[32px] bg-white p-10 text-center shadow-soft">
        <p className="text-7xl font-bold text-primary">404</p>
        <h2 className="mt-4 text-3xl font-semibold text-slate-900">Page not found</h2>
        <p className="mt-3 text-slate-500">The route you followed does not exist in the Smart Library system.</p>
        <Link to="/" className="mt-8 inline-flex rounded-3xl bg-primary px-6 py-3 text-white transition hover:bg-primary/90">Return Home</Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
