import Link from 'next/link';
import { Edit } from 'lucide-react';
import { UserAddress } from '@/types/user';
import { SetDefaultButton, DeleteAddressButton } from './ClientButtons';

interface AddressCardProps {
  address: UserAddress;
  mode: 'selection' | 'management';
  url: string;
  name?: string;
  defaultChecked?: boolean;
  required?: boolean;
}

export default function AddressCard({
  address,
  mode,
  url,
  name = 'deliveryAddressId',
  defaultChecked = false,
  required = false
}: AddressCardProps) {
  const cardContent = (
    <>
      <div className="flex items-start space-x-3">
        {mode === 'selection' && (
          <div className="mt-1">
            <input
              type="radio"
              id={`address-${address.id}`}
              name={name}
              value={address.id}
              defaultChecked={defaultChecked}
              required={required}
              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
            />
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
          <Link
            href={`/${url}/uredi-adresu/${address.id}`}
            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
            title="Uredi adresu"
            scroll={false}
          >
            <Edit className="h-4 w-4" />
          </Link>

          {!address.isDefault && (
            <SetDefaultButton addressId={address.id} />
          )}

          <DeleteAddressButton addressId={address.id} />
        </div>
      </div>
    </>
  );

  if (mode === 'selection') {
    return (
      <div className="relative">
        <label
          htmlFor={`address-${address.id}`}
          className="block border border-gray-200 rounded-lg p-4 cursor-pointer transition-colors hover:border-gray-300 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
        >
          {cardContent}
        </label>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      {cardContent}
    </div>
  );
}