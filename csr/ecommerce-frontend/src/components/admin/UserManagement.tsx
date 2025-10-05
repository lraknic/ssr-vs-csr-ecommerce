import { useState, useEffect } from 'react';
import { 
  Users, UserCheck, ShoppingCart, Euro, 
  Search, X, Edit, UserX, UserCheck2, TrendingUp
} from 'lucide-react';
import { UserManagement, UserFilter, UserStatistics, ChangeUserTypeDto } from '../../types/user';
import { UserType, USER_TYPE } from '../../utils/constants';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate } from '../../utils/helpers';
import { PagedResult } from '../../types/pagedResult';
import Pagination from '../common/Pagination';

const UserManagementComponent = () => {
  const { user } = useAuth();
  const [usersData, setUsersData] = useState<PagedResult<UserManagement>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  });
  const [statistics, setStatistics] = useState<UserStatistics>({
    totalUsers: 0,
    registeredUsers: 0,
    adminUsers: 0,
    newUsersLast30Days: 0,
    usersWithOrders: 0,
    averageOrdersPerUser: 0,
    averageOrderValuePerUser: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>('');
  const [userTypeFilter, setUserTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize] = useState<number>(20);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [newUserType, setNewUserType] = useState<UserType>(USER_TYPE.REGISTERED);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (debouncedSearchTerm !== undefined || userTypeFilter !== 'all') {
      loadUsers();
    }
  }, [debouncedSearchTerm, userTypeFilter, currentPage]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersResponse, statisticsData] = await Promise.all([
        userService.getAllUsers({
          page: currentPage,
          pageSize: pageSize,
          ...(userTypeFilter !== 'all' && { userType: userTypeFilter as UserType }),
          ...(debouncedSearchTerm && { searchTerm: debouncedSearchTerm })
        }),
        userService.getUserStatistics()
      ]);
      
      setUsersData(usersResponse);
      setStatistics(statisticsData);
    } catch (error) {
      console.error('Greška pri učitavanju podataka:', error);
      setError('Greška pri učitavanju podataka');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setError('');
    
    try {
      const filter: UserFilter = {
        page: currentPage,
        pageSize: pageSize,
        ...(userTypeFilter !== 'all' && { userType: userTypeFilter as UserType }),
        ...(debouncedSearchTerm && { searchTerm: debouncedSearchTerm })
      };
      
      const usersResponse = await userService.getAllUsers(filter);
      setUsersData(usersResponse);
    } catch (error) {
      console.error('Greška pri pretraživanju korisnika:', error);
      setError('Greška pri pretraživanju korisnika');
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleUserTypeFilterChange = (userType: string) => {
    setUserTypeFilter(userType);
    setCurrentPage(1);
  };

  const handleEditUserType = (userId: number, currentType: UserType) => {
    setEditingUserId(userId);
    setNewUserType(currentType);
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
  };

  const isUserAdmin = (userType: UserType) => {
    return userType === USER_TYPE.ADMIN;
  };

  const canEdit = (userId: number) => {
    return user?.id !== userId;
  }

  const handleUpdateUserType = async (userId: number) => {
    setError('');
    setSuccess('');

    try {
      const changeUserTypeDto: ChangeUserTypeDto = {
        userType: newUserType
      };
      
      await userService.changeUserType(userId, changeUserTypeDto);
      setSuccess('Tip korisnika je uspješno ažuriran');
      setEditingUserId(null);
      await loadUsers();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri ažuriranju tipa korisnika');
    }
  };

  const handleToggleUserStatus = async (userId: number, isDisabled: boolean) => {
    setError('');
    setSuccess('');

    try {
      if (isDisabled) {
        await userService.enableUser(userId);
        setSuccess('Korisnik je uspješno aktiviran');
      } else {
        await userService.disableUser(userId);
        setSuccess('Korisnik je uspješno deaktiviran');
      }
      await loadUsers();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri mijenjanju statusa korisnika');
    }
  };

  const getUserTypeText = (userType: UserType) => {
    return userType === USER_TYPE.ADMIN ? 'Administrator' : 'Registriran';
  };

  const getUserTypeColor = (userType: UserType) => {
    return userType === USER_TYPE.ADMIN 
      ? 'bg-purple-100 text-purple-800' 
      : 'bg-blue-100 text-blue-800';
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Učitavanje korisnika...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold">Upravljanje korisnicima</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pretraži po imenu, emailu, ID-u..."
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-full">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Broj korisnika s narudžbama</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.usersWithOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Broj novih korisnika u zadnjih 30 dana</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.newUsersLast30Days}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full">
              <ShoppingCart className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Prosječni broj narudžbi po korisniku</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.averageOrdersPerUser}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-full">
              <Euro className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Prosječna vrijednost završenih narudžbi</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(statistics.averageOrderValuePerUser)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => handleUserTypeFilterChange('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            userTypeFilter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Svi ({statistics.totalUsers})
        </button>
        <button
          onClick={() => handleUserTypeFilterChange(USER_TYPE.REGISTERED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            userTypeFilter === USER_TYPE.REGISTERED
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Registrirani ({statistics.registeredUsers})
        </button>
        <button
          onClick={() => handleUserTypeFilterChange(USER_TYPE.ADMIN)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            userTypeFilter === USER_TYPE.ADMIN
              ? 'bg-purple-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Administratori ({statistics.adminUsers})
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearMessages} className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex justify-between items-center">
          <span>{success}</span>
          <button onClick={clearMessages} className="text-green-500 hover:text-green-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">
            Lista korisnika ({usersData.totalCount})
            {debouncedSearchTerm && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                - rezultati za "{debouncedSearchTerm}"
              </span>
            )}
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Korisnik</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Tip</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Datum registracije</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Broj narudžbi</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Ukupno potrošeno</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {usersData.items.map((user) => {
                const isEditing = editingUserId === user.id;
                
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                        {user.phone && (
                          <div className="text-sm text-gray-500">{user.phone}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <div className="flex items-center space-x-2">
                          <select
                            value={newUserType}
                            onChange={(e) => setNewUserType(e.target.value as UserType)}
                            className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="Registered">Registriran</option>
                            <option value="Admin">Administrator</option>
                          </select>
                          <button
                            onClick={() => handleUpdateUserType(user.id)}
                            className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                          >
                            Spremi
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="px-2 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700"
                          >
                            Odustani
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUserTypeColor(user.userType)}`}>
                            {getUserTypeText(user.userType)}
                          </span>
                          {canEdit(user.id) && (
                            <button
                              onClick={() => handleEditUserType(user.id, user.userType)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Promijeni tip korisnika"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span>{formatDate(user.createdAt)}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span>{user.orderCount}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span>
                        {formatPrice(user.totalOrderValue)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.isDisabled 
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {user.isDisabled ? 'Deaktiviran' : 'Aktivan'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      {user.isDisabled ? (
                        <button
                          onClick={() => handleToggleUserStatus(user.id, user.isDisabled)}
                          className="text-green-600 hover:text-green-900"
                          title="Aktiviraj korisnika"
                        >
                          <UserCheck2 className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleUserStatus(user.id, user.isDisabled)}
                          disabled={isUserAdmin(user.userType)}
                          className={`transition-colors ${
                            isUserAdmin(user.userType)
                              ? 'text-gray-400 cursor-not-allowed' 
                              : 'text-red-600 hover:text-red-900'
                          }`}
                          title={`${
                            isUserAdmin(user.userType)
                              ? 'Ne možeš deaktivirati administratorski račun' 
                              : 'Deaktiviraj korisnika'
                          }`}
                        >
                          <UserX className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {usersData.items.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {debouncedSearchTerm || userTypeFilter !== 'all' ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema korisnika za prikaz</p>
                  {debouncedSearchTerm && (
                    <p className="text-sm mt-1">Pokušajte s drugim pojmom za pretraživanje</p>
                  )}
                </>
              ) : (
                <>
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema korisnika za prikaz</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {usersData.totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={usersData.page}
            totalPages={usersData.totalPages}
            totalCount={usersData.totalCount}
            pageSize={usersData.pageSize}
            onPageChange={handlePageChange}
            itemType="korisnika"
          />
        </div>
      )}
    </div>
  );
};

export default UserManagementComponent;