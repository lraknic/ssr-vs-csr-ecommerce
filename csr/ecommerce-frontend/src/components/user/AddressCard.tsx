import { useState } from 'react';
import { Edit, Star, Trash2, Check } from 'lucide-react';
import { UserAddress } from '../../types/user';
import { userAddressService } from '../../services/userAddressService';
import AddressFormModal from './AddressFormModal';

interface AddressCardProps {
  address: UserAddress;
  mode: 'selection' | 'management';
  isSelected?: boolean;
  onSelect?: (addressId: number) => void;
  onError?: (message: string) => void;
  onSuccess?: (message: string) => void;
  onAddressUpdated?: () => void;
}

const AddressCard = ({
  address,
  mode,
  isSelected = false,
  onSelect,
  onError,
  onSuccess,
  onAddressUpdated
}: AddressCardProps) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSettingDefault, setIsSettingDefault] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCardClick = () => {
    if (mode === 'selection' && onSelect) {
      onSelect(address.id);
    }
  };

  const handleEditClick = () => {
    setShowEditModal(true);
  };

  const handleSetDefaultClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSettingDefault(true);

    try {
      await userAddressService.setDefaultAddress(address.id);
      onSuccess?.('Zadana adresa je uspješno postavljena');
      onAddressUpdated?.();
    } catch (error: any) {
      onError?.(error.response?.data?.message || 'Greška pri postavljanju zadane adrese');
    } finally {
      setIsSettingDefault(false);
    }
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!window.confirm('Jeste li sigurni da želite obrisati ovu adresu?')) {
      return;
    }

    setIsDeleting(true);

    try {
      await userAddressService.deleteAddress(address.id);
      onSuccess?.('Adresa je uspješno obrisana');
      onAddressUpdated?.();
    } catch (error: any) {
      onError?.(error.response?.data?.message || 'Greška pri brisanju adrese');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleModalSuccess = () => {
    setShowEditModal(false);
    onSuccess?.('Adresa je uspješno ažurirana');
    onAddressUpdated?.();
  };

  return (
    <>
      <div
        className={`border rounded-lg p-4 transition-colors ${
          mode === 'selection'
            ? `cursor-pointer ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`
            : 'border-gray-200'
        }`}
        onClick={handleCardClick}
      >
        <div className="flex items-start space-x-3">
          {mode === 'selection' && (
            <div className="mt-1">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                isSelected
                  ? 'border-blue-600 bg-blue-600'
                  : 'border-gray-300'
              }`}>
                {isSelected && (
                  <Check className="h-2 w-2 text-white" />
                )}
              </div>
            </div>
          )}

          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <p className="font-medium text-gray-900">
                {address.firstName} {address.lastName}
              </p>
              {address.isDefault && (
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                  Zadana
                </span>
              )}
            </div>
            <p className="text-gray-600">{address.addressLine1}</p>
            {address.addressLine2 && (
              <p className="text-gray-600">{address.addressLine2}</p>
            )}
            <p className="text-gray-600">
              {address.city}, {address.postalCode}, {address.country}
            </p>
            <p className="text-gray-600">
              {address.phone}
            </p>
          </div>

          <div className="flex space-x-2 ml-4">
            <button
              onClick={handleEditClick}
              disabled={isDeleting || isSettingDefault}
              className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Uredi adresu"
            >
              <Edit className="h-4 w-4" />
            </button>

            {!address.isDefault && (
              <button
                onClick={handleSetDefaultClick}
                disabled={isSettingDefault || isDeleting}
                className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Postavi kao zadanu"
              >
                <Star className="h-4 w-4" />
              </button>
            )}

            <button
              onClick={handleDeleteClick}
              disabled={isDeleting || isSettingDefault}
              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Obriši adresu"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {showEditModal && (
        <AddressFormModal
          address={address}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleModalSuccess}
        />
      )}
    </>
  );
};

export default AddressCard;