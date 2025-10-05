'use client';

import { useState, useTransition, useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image'
import { ImagePlus, X, ChevronLeft, ChevronRight, Trash2, Images } from 'lucide-react';
import { Product, ProductImage } from '@/types/product';
import { uploadProductImagesAction, deleteProductImageAction, reorderProductImagesAction, ImageUploadState } from '@/lib/productActions';

interface ProductImageManagementModalProps {
  product: Product;
  images: ProductImage[];
  error?: boolean;
}

const MAX_IMAGES = 6;

export default function ProductImageManagementModal({ product, images: initialImages, error }: ProductImageManagementModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [images, setImages] = useState<ProductImage[]>(initialImages.sort((a, b) => a.displayOrder - b.displayOrder));
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string>('');
  const [localSuccess, setLocalSuccess] = useState<string>('');

  const initialUploadState: ImageUploadState = {
    success: false,
    message: '',
  };

  const [uploadState, uploadAction] = useActionState(uploadProductImagesAction, initialUploadState);

  useEffect(() => {
    setImages(initialImages.sort((a, b) => a.displayOrder - b.displayOrder));
  }, [initialImages]);

  useEffect(() => {
    if (uploadState.success && uploadState.message) {
      router.refresh();
    }
  }, [uploadState, router]);

  const handleClose = () => {
    router.back();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length + images.length > MAX_IMAGES) {
      setLocalError(`Maksimalno možete imati ${MAX_IMAGES} slika po proizvodu`);
      return;
    }

    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024;
      
      if (!isImage) {
        setLocalError('Možete učitati samo slike sljedećih formata: image/jpeg,image/jpg,image/png,image/gif,image/webp');
        return false;
      }
      
      if (!isValidSize) {
        setLocalError('Slika ne smije biti veća od 5MB');
        return false;
      }
      
      return true;
    });

    setSelectedFiles(validFiles);
    setLocalError('');
  };

  const handleUpload = () => {
    if (selectedFiles.length === 0) return;

    const formData = new FormData();
    formData.append('productId', product.id.toString());
    
    selectedFiles.forEach(file => {
      formData.append('images', file);
    });
    
    const startDisplayOrder = images.length > 0 ? Math.max(...images.map(img => img.displayOrder)) + 1 : 1;
    formData.append('startDisplayOrder', startDisplayOrder.toString());

    setSelectedFiles([]);
    const fileInput = document.getElementById('imageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';

    setLocalError('');

    startTransition(() => {
      uploadAction(formData);
    });
  };

  const handleDelete = async (imageId: number) => {
    if (!window.confirm('Jeste li sigurni da želite obrisati ovu sliku?')) {
      return;
    }

    setLocalError('');

    startTransition(async () => {
      try {
        await deleteProductImageAction(product.id, imageId);
        setLocalSuccess('Slika je obrisana');

        setImages(prev => prev.filter(img => img.id !== imageId));

        router.refresh();
      } catch (error: any) {
        setLocalError(error.message || 'Greška pri brisanju slike');
      }
    });
  };

  const handleMoveImage = async (imageId: number, direction: 'left' | 'right') => {
    const currentIndex = images.findIndex(img => img.id === imageId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= images.length) return;

    const newImages = [...images];
    const temp = newImages[currentIndex].displayOrder;
    newImages[currentIndex].displayOrder = newImages[newIndex].displayOrder;
    newImages[newIndex].displayOrder = temp;

    newImages.sort((a, b) => a.displayOrder - b.displayOrder);
    setImages(newImages);

    const orderMap: { [key: number]: number } = {};
    newImages.forEach(img => {
      orderMap[img.id] = img.displayOrder;
    });

    setLocalError('');

    startTransition(async () => {
      try {
        await reorderProductImagesAction(product.id, orderMap);
        setLocalSuccess('Redoslijed slika je ažuriran');

        router.refresh();
      } catch (error: any) {
        setLocalError(error.message || 'Greška pri mijenjanju redoslijeda');
        setImages(initialImages.sort((a, b) => a.displayOrder - b.displayOrder));
      }
    });
  };

  const clearMessages = () => {
    setLocalError('');
    setLocalSuccess('');
  };

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <p className="text-red-600">Greška pri učitavanju slika</p>
          <button
            onClick={handleClose}
            className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Zatvori
          </button>
        </div>
      </div>
    );
  }

  const showError = localError || (!uploadState.success && uploadState.message);
  const showSuccess = localSuccess || (uploadState.success && uploadState.message);
  const errorMessage = localError || uploadState.message;
  const successMessage = localSuccess || uploadState.message;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">
              Upravljanje slikama - {product.name}
            </h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {showError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex justify-between items-center">
              <span>{errorMessage}</span>
              <button onClick={clearMessages} className="text-red-500 hover:text-red-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {showSuccess && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex justify-between items-center">
              <span>{successMessage}</span>
              <button onClick={clearMessages} className="text-green-500 hover:text-green-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h4 className="font-medium mb-3">
              Dodaj nove slike
            </h4>
            
            <div className="space-y-4">
              <div>
                <input
                  id="imageUpload"
                  type="file"
                  multiple
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleFileSelect}
                  disabled={images.length >= MAX_IMAGES || isPending}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold
                          file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maksimalno {MAX_IMAGES} slika, svaka do 5MB (JPG, PNG, GIF, WebP)
                </p>
              </div>

              {selectedFiles.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Odabrane datoteke ({selectedFiles.length}):
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {selectedFiles.map((file, index) => (
                      <li key={index}>• {file.name}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={handleUpload}
                disabled={isPending || selectedFiles.length === 0 || images.length >= MAX_IMAGES}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{isPending ? 'Slanje slika...' : 'Učitaj slike'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-medium">Postojeće slike ({images.length}/{MAX_IMAGES})</h4>
            
            {images.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Images className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Nema slika za prikaz</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((image, index) => (
                  <div key={image.id} className="border rounded-lg p-4 space-y-3">
                    <div className="relative">
                      <Image
                        src={image.imageUrl}
                        alt={image.altText || `Slika ${index + 1}`}
                        width={500}
                        height={300}
                        className="w-full h-32 object-cover rounded"
                      />
                    </div>

                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => handleMoveImage(image.id, 'left')}
                        disabled={index === 0 || isPending}
                        className="p-1 text-gray-600 hover:text-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Pomakni lijevo"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleMoveImage(image.id, 'right')}
                        disabled={index === images.length - 1 || isPending}
                        className="p-1 text-gray-600 hover:text-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Pomakni desno"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(image.id)}
                        disabled={isPending}
                        className="p-1 text-red-600 hover:text-red-800 disabled:opacity-30"
                        title="Obriši sliku"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}