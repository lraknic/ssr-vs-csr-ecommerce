import { userAddressService } from '@/services/userAddressService';
import AddressFormModal from '@/components/user/AddressFormModal';

interface EditAddressModalProps {
  params: Promise<{ id: string }>;
}

export default async function EditAddressModal({ params }: EditAddressModalProps) {
  const { id } = await params;
  const addressId = parseInt(id);
  
  let address = null;
  let error = false;

  try {
    address = await userAddressService.getAddressById(addressId);
  } catch (err) {
    console.error('Failed to get address data:', err);
    error = true;
  }

  return <AddressFormModal mode="edit" address={address} error={error} />;
}