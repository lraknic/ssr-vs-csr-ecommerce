import { Link, useNavigate } from 'react-router-dom';
import RegisterForm from '../components/auth/RegisterForm';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    navigate('/');
  }

  const handleRegisterSuccess = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Registrirajte novi račun
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            ili{' '}
            <Link
              to="/prijava"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              se prijavite u postojeći račun
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow rounded-lg">
          <RegisterForm onSuccess={handleRegisterSuccess} />
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              * označava obavezne stavke
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;