import api from './api';
import { User, UpdateUserProfileDto, ChangePasswordDto, UserManagement, UserFilter, UserStatistics, ChangeUserTypeDto } from '../types/user';
import { PagedResult } from '../types/pagedResult';
import { ENDPOINTS } from '../utils/constants';

export const userService = {
  async updateProfile(userProfileData: UpdateUserProfileDto): Promise<User> {
    const response = await api.put<User>(ENDPOINTS.USERS.PROFILE, userProfileData);
    return response.data;
  },

  async changePassword(changePasswordData: ChangePasswordDto): Promise<void> {
    await api.put(ENDPOINTS.USERS.CHANGE_PASSWORD, changePasswordData);
  },

  async getAllUsers(filter: UserFilter = {}): Promise<PagedResult<UserManagement>> {
    const params = new URLSearchParams();
    
    if (filter.userType) params.append('UserType', filter.userType);
    if (filter.searchTerm) params.append('SearchTerm', filter.searchTerm);
    if (filter.page) params.append('Page', filter.page.toString());
    if (filter.pageSize) params.append('PageSize', filter.pageSize.toString());

    const response = await api.get<PagedResult<UserManagement>>(`${ENDPOINTS.USERS.ADMIN_ALL}?${params.toString()}`);
    return response.data;
  },

  async getUserStatistics(): Promise<UserStatistics> {
    const response = await api.get<UserStatistics>(ENDPOINTS.USERS.ADMIN_STATISTICS);
    return response.data;
  },

  async changeUserType(userId: number, changeUserTypeData: ChangeUserTypeDto): Promise<User> {
    const response = await api.put<User>(`${ENDPOINTS.USERS.ADMIN}/${userId}/change-type`, changeUserTypeData);
    return response.data;
  },

  async disableUser(userId: number): Promise<void> {
    await api.put(`${ENDPOINTS.USERS.ADMIN}/${userId}/disable`);
  },

  async enableUser(userId: number): Promise<void> {
    await api.put(`${ENDPOINTS.USERS.ADMIN}/${userId}/enable`);
  },

  async deleteAccount(): Promise<boolean> {
    const response = await api.delete(`${ENDPOINTS.USERS.PROFILE}/`);
    return response.status === 200;
  },
};