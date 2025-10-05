import { requireAdmin } from '@/lib/auth';
import { 
  Users, UserCheck, ShoppingCart, Euro, 
  Search, TrendingUp
} from 'lucide-react';
import { UserManagement, UserFilter, UserStatistics } from '@/types/user';
import { UserType } from '@/utils/constants';
import { userService } from '@/services/userService';
import { formatPrice, formatDate } from '@/utils/helpers';
import { PagedResult } from '@/types/pagedResult';
import Pagination from '@/components/common/Pagination';
import ToggleUserStatusButton from '@/components/admin/ToggleUserStatusButton';
import UserTypeEditor from '@/components/admin/UserTypeEditor';
import UserFilterTabs from '@/components/admin/UserFilterTabs';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Upravljanje korisnicima',
  description: 'Pregledajte korisnike i upravljajte korisničkim računima.',
};

interface UsersPageProps {
  searchParams: Promise<{
    pretraga?: string;
    tip?: string;
    page?: string;
    pageSize?: string;
  }>;
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const currentUser = await requireAdmin();

  const searchParamsData = await searchParams;
  const currentParams = new URLSearchParams(searchParamsData);
  const baseUrl = '/admin/korisnici';

  const searchTerm = searchParamsData.pretraga || '';
  const userTypeFilter = searchParamsData.tip || 'all';

  const filter: UserFilter = {
    userType: userTypeFilter !== 'all' ? userTypeFilter as UserType : undefined,
    page: parseInt(searchParamsData.page || '1'),
    pageSize: parseInt(searchParamsData.pageSize || '20'),
    searchTerm: searchTerm || undefined
  };

  let usersData: PagedResult<UserManagement> = {
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  };
  
  let statistics: UserStatistics = {
    totalUsers: 0,
    registeredUsers: 0,
    adminUsers: 0,
    newUsersLast30Days: 0,
    usersWithOrders: 0,
    averageOrdersPerUser: 0,
    averageOrderValuePerUser: 0
  };
  
  let error = '';

  try {
    const [usersResponse, statisticsResponse] = await Promise.all([
      userService.getAllUsers(filter),
      userService.getUserStatistics()
    ]);

    usersData = usersResponse;
    statistics = statisticsResponse;
  } catch (err) {
    error = 'Greška pri učitavanju podataka';
    console.error('Users page error:', err);
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold">Upravljanje korisnicima</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 lg:w-80">
            <form action={baseUrl} method="get" className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                name="pretraga"
                defaultValue={searchTerm}
                placeholder="Pretraži po imenu, emailu, ID-u..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {userTypeFilter !== 'all' && (
                <input type="hidden" name="tip" value={userTypeFilter} />
              )}
            </form>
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

      <UserFilterTabs statistics={statistics} baseUrl={baseUrl} />

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">
            Lista korisnika ({usersData.totalCount})
            {searchTerm && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                - rezultati za &quot;{searchTerm}&quot;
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
              {usersData.items.map((user) => (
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
                    <UserTypeEditor user={user} currentUser={currentUser} />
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
                    <ToggleUserStatusButton user={user} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {usersData.items.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm || userTypeFilter !== 'all' ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema korisnika za prikaz</p>
                  {searchTerm && (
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
            baseUrl={baseUrl}
            currentParams={currentParams}
            itemType="korisnika"
          />
        </div>
      )}
    </div>
  );
}