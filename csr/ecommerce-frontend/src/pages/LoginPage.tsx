import { Link, useNavigate } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    navigate('/');
  }

  const handleLoginSuccess = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Prijavi se u svoj račun
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            ili{' '}
            <Link
              to="/registracija"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              registriraj novi račun
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow rounded-lg">
          <LoginForm onSuccess={handleLoginSuccess} />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;