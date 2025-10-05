'use client';

import { useTransition } from 'react';
import { UserCheck2, UserX } from 'lucide-react';
import { toggleUserStatusAction } from '@/lib/usersActions';
import { USER_TYPE } from '@/utils/constants';
import { UserManagement } from '@/types/user';

interface ToggleUserStatusButtonProps {
  user: UserManagement;
}

export default function ToggleUserStatusButton({ user }: ToggleUserStatusButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggleUserStatus = () => {
    const action = user.isDisabled ? 'aktivirati' : 'deaktivirati';
    if (!window.confirm(`Jeste li sigurni da želite ${action} ovog korisnika?`)) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await toggleUserStatusAction(user.id, user.isDisabled);
        if (!result.success) {
          alert(result.message);
        }
      } catch (error: any) {
        alert('Greška pri promjeni statusa korisnika');
      }
    });
  };

  if (user.userType === USER_TYPE.ADMIN) {
    return (
      <>
        <button
          onClick={handleToggleUserStatus}
          disabled={true}
          className="text-gray-400 cursor-not-allowed"
          title="Ne možeš deaktivirati administratorski račun"
        >
          <UserX className="h-4 w-4" />
      </button>
      </>
    )
  }

  return (
    <>
      {user.isDisabled ? (
        <button
          onClick={handleToggleUserStatus}
          disabled={isPending}
          className="text-green-600 hover:text-green-900 disabled:opacity-50"
          title="Aktiviraj korisnika"
        >
          <UserCheck2 className="h-4 w-4" />
        </button>
      ) : (
        <button
          onClick={handleToggleUserStatus}
          disabled={isPending}
          className="text-red-600 hover:text-red-900 disabled:opacity-50"
          title="Deaktiviraj korisnika"
        >
          <UserX className="h-4 w-4" />
        </button>
      )}
    </>
  );
}