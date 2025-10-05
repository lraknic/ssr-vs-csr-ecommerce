'use client';

import { useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { deleteAccountAction, setDefaultAddressAction, deleteAddressAction } from '@/lib/userActions';

interface SetDefaultButtonProps {
  addressId: number;
}

interface DeleteAddressButtonProps {
  addressId: number;
}

export function DeleteAccountButton() {
  const [error, setError] = useState<string>('');

  const handleDeleteAccount = async () => {
    if (!window.confirm('Jeste li sigurni da želite obrisati svoj račun? Ova akcija je nepovratna.')) {
      return;
    }

    try {
      await deleteAccountAction();
    } catch (error: any) {
      setError(error.message || 'Greška pri brisanju računa');
    }
  };

  return (
    <>
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded z-50">
          {error}
        </div>
      )}
      <button
        onClick={handleDeleteAccount}
        className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
      >
        <Trash2 className="h-4 w-4" />
        <span>Obriši račun</span>
      </button>
    </>
  );
}

export function SetDefaultButton({ addressId }: SetDefaultButtonProps) {
  const [error, setError] = useState<string>('');

  const handleSetDefault = async () => {
    try {
      await setDefaultAddressAction(addressId);
      setError('');
    } catch (error: any) {
      setError(error.message || 'Greška pri postavljanju zadane adrese');
    }
  };

  return (
    <>
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded z-50">
          {error}
        </div>
      )}
      <button
        type="button"
        onClick={handleSetDefault}
        className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Postavi kao zadanu"
      >
        <Star className="h-4 w-4" />
      </button>
    </>
  );
}

export function DeleteAddressButton({ addressId }: DeleteAddressButtonProps) {
  const [error, setError] = useState<string>('');

  const handleDeleteAddress = async () => {
    if (!window.confirm('Jeste li sigurni da želite obrisati ovu adresu?')) {
      return;
    }

    try {
      await deleteAddressAction(addressId);
      setError('');
    } catch (error: any) {
      setError(error.message || 'Greška pri brisanju adrese');
    }
  };

  return (
    <>
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded z-50">
          {error}
        </div>
      )}
      <button
        type="button"
        onClick={handleDeleteAddress}
        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Obriši adresu"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </>
  );
}