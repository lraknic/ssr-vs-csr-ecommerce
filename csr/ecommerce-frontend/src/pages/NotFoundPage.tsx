import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-blue-600 mb-4">404</h1>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Stranica nije pronađena
          </h2>
          <p className="text-gray-600">
            Žao nam je, stranica koju tražite ne postoji ili je premještena.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center space-x-2 w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home className="h-5 w-5" />
            <span>Povratak na početnu</span>
          </Link>

          <Link
            to="/proizvodi"
            className="inline-flex items-center justify-center space-x-2 w-full bg-white text-blue-600 border border-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Search className="h-5 w-5" />
            <span>Pregledaj proizvode</span>
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center space-x-2 w-full text-gray-600 hover:text-gray-800 px-6 py-3 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Idi nazad</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;