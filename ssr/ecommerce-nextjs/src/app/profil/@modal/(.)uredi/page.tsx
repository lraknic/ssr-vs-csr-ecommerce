import { requireAuth } from '@/lib/auth';
import EditProfileFormModal from './EditProfileFormModal';

export const dynamic = 'force-dynamic';

export default async function EditProfileModal() {
  let user = null;
  let error = false;

  try {
    user = await requireAuth();
  } catch (err) {
    console.error('Failed to get user data in modal:', err);
    error = true;
  }

  return <EditProfileFormModal user={user} error={error} />;
}