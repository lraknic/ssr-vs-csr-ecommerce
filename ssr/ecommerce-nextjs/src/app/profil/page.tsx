import { requireAuth } from '@/lib/auth';
import { userAddressService } from '@/services/userAddressService';
import { UserAddress } from '@/types/user';
import { User, Edit, MapPin, Plus, Key } from 'lucide-react';
import Link from 'next/link';
import { DeleteAccountButton } from '@/components/user/ClientButtons';
import { formatDateTime } from '@/utils/helpers';
import AddressCard from '@/components/user/AddressCard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Moj profil',
  description: 'Pregledajte i uredite svoje osobne podatke, adrese za dostavu i promijenite lozinku.',
};

export default async function ProfilePage() {
  const user = await requireAuth();
  
  let addresses: UserAddress[] = [];
  
  try {
    addresses = await userAddressService.getUserAddresses();
  } catch (error) {
    console.error('Failed to load addresses:', error);
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Greška pri učitavanju profila</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Moj profil</h1>
                <p className="text-sm text-gray-600">
                  Upravljajte svojim osobnim podacima
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Link 
                href="/profil/uredi"
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                scroll={false}
              >
                <Edit className="h-4 w-4" />
                <span>Uredi profil</span>
              </Link>
              
              <DeleteAccountButton />
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ime
                </label>
                <p className="text-gray-900 py-2">{user.firstName}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prezime
                </label>
                <p className="text-gray-900 py-2">{user.lastName}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <p className="text-gray-900 py-2">{user.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefon
              </label>
              <p className="text-gray-900 py-2">{user.phone || 'Nije uneseno'}</p>
            </div>

            <div className="border-t pt-6 text-gray-200">
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Tip korisnika:</strong> {user.userType}</p>
                <p><strong>Član od:</strong> {formatDateTime(user.createdAt)}</p>
                <p><strong>Zadnje ažuriranje:</strong> {formatDateTime(user.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md mt-6" id="addresses-section">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <MapPin className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Moje adrese</h2>
                <p className="text-sm text-gray-600">
                  Upravljajte adresama za dostavu
                </p>
              </div>
            </div>
            
            <Link 
              href="/profil/dodaj-adresu"
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              scroll={false}
            >
              <Plus className="h-4 w-4" />
              <span>Dodaj adresu</span>
            </Link>
          </div>
        </div>

        <div className="p-6">
          {addresses.length === 0 ? (
            <div className="text-center py-8">
              <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Nemate dodanu adresu</p>
              <p className="text-sm text-gray-500 mt-1">
                Dodajte adresu za lakše naručivanje
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  mode="management"
                  url="profil"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md mt-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-red-100 p-2 rounded-full">
                <Key className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Sigurnost</h2>
                <p className="text-sm text-gray-600">
                  Promijenite svoju lozinku
                </p>
              </div>
            </div>
            
            <Link
              href="/profil/promijeni-lozinku"
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              scroll={false}
            >
              <Key className="h-4 w-4" />
              <span>Promijeni lozinku</span>
            </Link>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center py-8">
            <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Kliknite na gumb iznad za promjenu lozinke</p>
            <p className="text-sm text-gray-500 mt-1">
              Preporučujemo korištenje jake lozinke
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}