'use client';

import { useState, useTransition } from 'react';
import { Edit } from 'lucide-react';
import { changeUserTypeAction } from '@/lib/usersActions';
import { UserType, USER_TYPE } from '@/utils/constants';
import { UserManagement, User } from '@/types/user';

interface UserTypeEditorProps {
  user: UserManagement;
  currentUser: User;
}

export default function UserTypeEditor({ user, currentUser }: UserTypeEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newUserType, setNewUserType] = useState<UserType>(user.userType);
  const [isPending, startTransition] = useTransition();

  const canEdit = user.id !== currentUser.id;

  const getUserTypeText = (userType: UserType) => {
    return userType === USER_TYPE.ADMIN ? 'Administrator' : 'Registriran';
  };

  const getUserTypeColor = (userType: UserType) => {
    return userType === USER_TYPE.ADMIN 
      ? 'bg-purple-100 text-purple-800' 
      : 'bg-blue-100 text-blue-800';
  };

  const handleEdit = () => {
    setIsEditing(true);
    setNewUserType(user.userType);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNewUserType(user.userType);
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        const result = await changeUserTypeAction(user.id, newUserType);
        if (result.success) {
          setIsEditing(false);
        } else {
          alert(result.message);
        }
      } catch (error: any) {
        alert('Greška pri ažuriranju tipa korisnika');
      }
    });
  };

  if (isEditing) {
    return (
      <div className="flex items-center space-x-2">
        <select
          value={newUserType}
          onChange={(e) => setNewUserType(e.target.value as UserType)}
          disabled={isPending}
          className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value={USER_TYPE.REGISTERED}>Registriran</option>
          <option value={USER_TYPE.ADMIN}>Administrator</option>
        </select>
        <button
          onClick={handleSave}
          disabled={isPending}
          className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? 'Spremanje...' : 'Spremi'}
        </button>
        <button
          onClick={handleCancel}
          disabled={isPending}
          className="px-2 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700 disabled:opacity-50"
        >
          Odustani
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2">
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUserTypeColor(user.userType)}`}>
        {getUserTypeText(user.userType)}
      </span>
      {canEdit && (
        <button
          onClick={handleEdit}
          className="text-blue-600 hover:text-blue-900"
          title="Promijeni tip korisnika"
        >
          <Edit className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}