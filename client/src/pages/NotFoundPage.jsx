import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
    <p className="text-8xl font-bold text-primary-200 mb-4">404</p>
    <h1 className="text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
    <p className="text-gray-500 mb-8">The page you're looking for doesn't exist or was moved.</p>
    <Link to="/" className="btn-primary">Go Home</Link>
  </div>
);

export default NotFoundPage;
