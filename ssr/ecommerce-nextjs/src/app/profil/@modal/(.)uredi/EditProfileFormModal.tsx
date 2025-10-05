'use client';

import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { X, Save } from 'lucide-react';
import { updateProfileAction, UpdateProfileState } from '@/lib/userActions';
import { User } from '@/types/user';

interface EditProfileFormModalProps {
  user: User | null;
  error: boolean;
}

export default function EditProfileFormModal({ user, error }: EditProfileFormModalProps) {
  const router = useRouter();

  const initialState: UpdateProfileState = {
    success: false,
    message: '',
  };

  const [state, formAction] = useActionState(updateProfileAction, initialState);

  const handleClose = () => {
    router.back();
  };

  if (error || !user) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <p className="text-red-600">Greška pri učitavanju korisničkih podataka</p>
          <button
            onClick={handleClose}
            className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Zatvori
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Uredi profil</h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {state.message && (
            <div className={`mb-4 px-4 py-3 rounded ${
              state.success 
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {state.message}
            </div>
          )}

          <form action={formAction} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ime
                </label>
                <input
                  type="text"
                  name="firstName"
                  defaultValue={user.firstName}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {state.errors?.firstName && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prezime
                </label>
                <input
                  type="text"
                  name="lastName"
                  defaultValue={user.lastName}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {state.errors?.lastName && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                defaultValue={user.email}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {state.errors?.email && (
                <p className="mt-1 text-sm text-red-600">{state.errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefon
              </label>
              <input
                type="tel"
                name="phone"
                defaultValue={user.phone || ''}
                placeholder="+385 12 345 6789"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onInput={(e) => {
                  const target = e.target as HTMLInputElement;
                  target.value = target.value.replace(/[^0-9\s+]/g, '');
                }}
              />
              {state.errors?.phone && (
                <p className="mt-1 text-sm text-red-600">{state.errors.phone}</p>
              )}
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <Save className="h-4 w-4" />
                <span>Spremi promjene</span>
              </button>
              
              <button
                type="button"
                onClick={handleClose}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                <X className="h-4 w-4" />
                <span>Odustani</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}