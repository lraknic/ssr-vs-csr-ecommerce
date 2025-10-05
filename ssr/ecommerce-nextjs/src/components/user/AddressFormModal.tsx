'use client';

import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { X, Save } from 'lucide-react';
import { createAddressAction, updateAddressAction, AddressState } from '@/lib/userActions';
import { UserAddress } from '@/types/user';

interface AddressFormModalProps {
  mode: 'add' | 'edit';
  address?: UserAddress | null;
  error?: boolean;
}

export default function AddressFormModal({ mode, address, error }: AddressFormModalProps) {
  const router = useRouter();

  const initialState: AddressState = {
    success: false,
    message: '',
  };

  const [state, formAction] = useActionState(
    mode === 'add' ? createAddressAction : updateAddressAction,
    initialState
  );

  const handleClose = () => {
    router.back();
  };

  const modalTitle = mode === 'add' ? 'Dodaj novu adresu' : 'Uredi adresu';

  if (error || (mode === 'edit' && !address)) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <p className="text-red-600">
            {mode === 'edit' ? 'Greška pri učitavanju adrese' : 'Greška pri učitavanju'}
          </p>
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
            <h3 className="text-lg font-semibold">{modalTitle}</h3>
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
            {mode === 'edit' && address && (
              <input type="hidden" name="addressId" value={address.id} />
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ime *
                </label>
                <input
                  type="text"
                  name="firstName"
                  defaultValue={mode === 'edit' ? address?.firstName : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ime"
                />
                {state.errors?.firstName && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prezime *
                </label>
                <input
                  type="text"
                  name="lastName"
                  defaultValue={mode === 'edit' ? address?.lastName : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Prezime"
                />
                {state.errors?.lastName && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Adresa *
              </label>
              <input
                type="text"
                name="addressLine1"
                defaultValue={mode === 'edit' ? address?.addressLine1 : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ulica i broj"
              />
              {state.errors?.addressLine1 && (
                <p className="mt-1 text-sm text-red-600">{state.errors.addressLine1}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dodatna adresa
              </label>
              <input
                type="text"
                name="addressLine2"
                defaultValue={mode === 'edit' ? address?.addressLine2 || '' : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Stan, kat, ostalo (opcionalno)"
              />
              {state.errors?.addressLine2 && (
                <p className="mt-1 text-sm text-red-600">{state.errors.addressLine2}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Grad *
                </label>
                <input
                  type="text"
                  name="city"
                  defaultValue={mode === 'edit' ? address?.city : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Zagreb"
                />
                {state.errors?.city && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Poštanski broj *
                </label>
                <input
                  type="text"
                  name="postalCode"
                  defaultValue={mode === 'edit' ? address?.postalCode : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="10000"
                  maxLength={5}
                  onInput={(e) => {
                    const target = e.target as HTMLInputElement;
                    target.value = target.value.replace(/[^0-9]/g, '');
                  }}
                />
                {state.errors?.postalCode && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.postalCode}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Država *
              </label>
              <input
                type="text"
                name="country"
                defaultValue={mode === 'edit' ? address?.country : 'Hrvatska'}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Hrvatska"
              />
              {state.errors?.country && (
                <p className="mt-1 text-sm text-red-600">{state.errors.country}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Telefon *
              </label>
              <input
                type="tel"
                name="phone"
                defaultValue={mode === 'edit' ? address?.phone : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+385 12 345 6789"
              />
              {state.errors?.phone && (
                <p className="mt-1 text-sm text-red-600">{state.errors.phone}</p>
              )}
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isDefault"
                defaultChecked={mode === 'edit' ? address?.isDefault : false}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                Postavi kao zadanu adresu
              </label>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <Save className="h-4 w-4" />
                <span>{mode === 'add' ? 'Spremi' : 'Spremi promjene'}</span>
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