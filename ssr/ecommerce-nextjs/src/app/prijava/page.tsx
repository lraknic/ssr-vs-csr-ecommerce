'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction, LoginState } from '@/lib/authActions';
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  const initialState: LoginState = {
    success: false,
    message: '',
  };

  const [state, formAction] = useActionState(loginAction, initialState);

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
              href="/registracija"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              registriraj novi račun
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow rounded-lg">
          {state.message && !state.success && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {state.message}
            </div>
          )}
          <LoginForm onSubmit={formAction} state={state} />
        </div>
      </div>
    </div>
  );
}