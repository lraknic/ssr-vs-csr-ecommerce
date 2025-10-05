import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import { User, Edit, Save, X, MapPin, Plus, Key, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { userAddressService } from '../services/userAddressService';
import { UpdateUserProfileDto, UserAddress, ChangePasswordDto } from '../types/user';
import { updateProfileSchema, changePasswordSchema } from '../utils/validation';
import AddressCard from '../components/user/AddressCard';
import AddressFormModal from '../components/user/AddressFormModal';
import { formatDateTime } from '../utils/helpers';

const ProfilePage = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string>('');

  const {
    register,
    handleSubmit: handleSubmitUserInfo,
    formState: { errors },
    reset
  } = useForm<UpdateUserProfileDto>({
    resolver: yupResolver(updateProfileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || ''
    }
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword
  } = useForm<ChangePasswordDto>({
    resolver: yupResolver(changePasswordSchema)
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    setAddressesLoading(true);
    try {
      const userAddresses = await userAddressService.getUserAddresses();
      setAddresses(userAddresses);
    } catch (error) {
      console.error('Error loading addresses:', error);
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleEditUserInfo = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');

    reset({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
    reset();
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Jeste li sigurni da želite obrisati svoj račun? Ova akcija je nepovratna.')) {
      return;
    }

    setDeleteLoading(true);
    setError('');

    try {
      await userService.deleteAccount();
      logout();
      navigate('/', { replace: true });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri brisanju računa');
    } finally {
      setDeleteLoading(false);
    }
  };

  const onSubmit = async (data: UpdateUserProfileDto) => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      await userService.updateProfile(data);
      
      await refreshUser();
      
      setSuccess('Profil je uspješno ažuriran');
      setIsEditing(false);
      
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri ažuriranju profila');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAddress = () => {
    setShowAddressModal(true);
  };

  const handleCloseAddressModal = () => {
    setShowAddressModal(false);
  };

  const handleAddressSuccess = async () => {
    await loadAddresses();
  };

  const handleShowPasswordForm = () => {
    setShowPasswordForm(true);
    setError('');
    setSuccess('');
    setPasswordError('');
    resetPassword();
  };

  const handleCancelPasswordForm = () => {
    setShowPasswordForm(false);
    setPasswordError('');
    resetPassword();
  };

  const onPasswordSubmit = async (data: ChangePasswordDto) => {
    setPasswordLoading(true);
    setError('');
    setSuccess('');
    setPasswordError('');

    try {
      await userService.changePassword(data);
      setSuccess('Lozinka je uspješno promijenjena');
      setShowPasswordForm(false);
      resetPassword();
    } catch (error: any) {
      setPasswordError(error.response?.data?.message || 'Greška pri promjeni lozinke');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Učitavanje profila...</p>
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
            
            {!isEditing && (
              <div className="flex space-x-3">
                <button
                  onClick={handleEditUserInfo}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Edit className="h-4 w-4" />
                  <span>Uredi profil</span>
                </button>
                
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteLoading}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{deleteLoading ? 'Brisanje...' : 'Obriši račun'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmitUserInfo(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ime
                </label>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      {...register('firstName')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-900 py-2">{user.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prezime
                </label>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      {...register('lastName')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-900 py-2">{user.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              {isEditing ? (
                <div>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>
              ) : (
                <p className="text-gray-900 py-2">{user.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefon
              </label>
              {isEditing ? (
                <div>
                  <input
                    type="tel"
                    {...register('phone')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+385 12 345 6789"
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      target.value = target.value.replace(/[^0-9\s+]/g, '');
                    }}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                  )}
                </div>
              ) : (
                <p className="text-gray-900 py-2">{user.phone || 'Nije uneseno'}</p>
              )}
            </div>

            <div className="border-t pt-6 text-gray-200">
              <div className="flex justify-between items-end">
                <div className="text-sm text-gray-600 space-y-1">
                  <p><strong>Tip korisnika:</strong> {user.userType}</p>
                  <p><strong>Član od:</strong> {formatDateTime(user.createdAt)}</p>
                  <p><strong>Zadnje ažuriranje:</strong> {formatDateTime(user.updatedAt)}</p>
                </div>
                
                {isEditing && (
                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save className="h-4 w-4" />
                      <span>{isLoading ? 'Spremanje...' : 'Spremi promjene'}</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                    >
                      <X className="h-4 w-4" />
                      <span>Odustani</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md mt-6">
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
            
            <button
              onClick={handleAddAddress}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Dodaj adresu</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {addressesLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mt-2">Učitavanje adresa...</p>
            </div>
          ) : addresses.length === 0 ? (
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
                  onError={setError}
                  onSuccess={setSuccess}
                  onAddressUpdated={loadAddresses}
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
            
            {!showPasswordForm && (
              <button
                onClick={handleShowPasswordForm}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                <Key className="h-4 w-4" />
                <span>Promijeni lozinku</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {showPasswordForm ? (
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4 max-w-md">
              {passwordError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {passwordError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trenutna lozinka
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    {...registerPassword('currentPassword')}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Unesite trenutnu lozinku"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nova lozinka
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    {...registerPassword('newPassword')}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Unesite novu lozinku"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Potvrdite novu lozinku
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...registerPassword('confirmNewPassword')}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ponovite novu lozinku"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordErrors.confirmNewPassword && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.confirmNewPassword.message}</p>
                )}
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4" />
                  <span>{passwordLoading ? 'Spremanje...' : 'Promijeni lozinku'}</span>
                </button>
                
                <button
                  type="button"
                  onClick={handleCancelPasswordForm}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                >
                  <X className="h-4 w-4" />
                  <span>Odustani</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-8">
              <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Kliknite na gumb iznad za promjenu lozinke</p>
              <p className="text-sm text-gray-500 mt-1">
                Preporučujemo korištenje jake lozinke
              </p>
            </div>
          )}
        </div>
      </div>

      {showAddressModal && (
        <AddressFormModal
          onClose={handleCloseAddressModal}
          onSuccess={handleAddressSuccess}
        />
      )}
    </div>
  );
};

export default ProfilePage;