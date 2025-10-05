import { useState, useEffect, ChangeEvent } from 'react';
import { ImagePlus, X, ChevronLeft, ChevronRight, Trash2, Images } from 'lucide-react';
import { Product, ProductImage } from '../../types/product';
import { productImageService } from '../../services/productImageService';

interface ProductImageManagementProps {
  product: Product;
  onClose: () => void;
  onImagesUpdated: () => void;
}

const ProductImageManagement = ({ product, onClose, onImagesUpdated }: ProductImageManagementProps) => {
  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const MAX_IMAGES = 6;

  useEffect(() => {
    loadImages();
  }, [product.id]);

  const loadImages = async () => {
    setLoading(true);
    try {
      const productImages = await productImageService.getProductImages(product.id);
      setImages(productImages.sort((a, b) => a.displayOrder - b.displayOrder));
    } catch (error) {
      console.error('Greška pri učitavanju slika:', error);
      setError('Greška pri učitavanju slika');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length + images.length > MAX_IMAGES) {
      setError(`Maksimalno možete imati ${MAX_IMAGES} slika po proizvodu`);
      return;
    }

    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024;
      
      if (!isImage) {
        setError('Možete učitati samo slike sljedećih formata: image/jpeg,image/jpg,image/png,image/gif,image/webp');
        return false;
      }
      
      if (!isValidSize) {
        setError('Slika ne smije biti veća od 5MB');
        return false;
      }
      
      return true;
    });

    setSelectedFiles(validFiles);
    setError('');
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      return;
    }

    setUploading(true);
    setError('');
    
    try {
      const startDisplayOrder = images.length > 0 ? Math.max(...images.map(img => img.displayOrder)) + 1 : 1;
      
      await productImageService.uploadMultipleImages(
        product.id,
        selectedFiles,
        undefined,
        startDisplayOrder
      );

      setSuccess(`Uspješno dodano ${selectedFiles.length} slika`);
      setSelectedFiles([]);
      
      const fileInput = document.getElementById('imageUpload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      await loadImages();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri slanju slika');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId: number) => {
    if (!window.confirm('Jeste li sigurni da želite obrisati ovu sliku?')) {
      return;
    }

    try {
      await productImageService.deleteProductImage(product.id, imageId);
      setSuccess('Slika je obrisana');
      await loadImages();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri brisanju slike');
    }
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

    const orderMap: { [key: number]: number } = {};
    newImages.forEach(img => {
      orderMap[img.id] = img.displayOrder;
    });

    try {
      await productImageService.reorderImages(product.id, orderMap);
      await loadImages();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri mijenjanju redoslijeda');
    }
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    <div className="text-center py-4">
      Učitavanje slika...
    </div>
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">
              Upravljanje slikama - {product.name}
            </h3>
            <button
              onClick={() => {
                onImagesUpdated();
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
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
                  disabled={images.length >= MAX_IMAGES}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold
                          file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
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
                disabled={uploading || selectedFiles.length === 0 || images.length >= MAX_IMAGES}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{uploading ? 'Slanje slika...' : 'Učitaj slike'}</span>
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
                      <img
                        src={image.imageUrl}
                        alt={image.altText || `Slika ${index + 1}`}
                        className="w-full h-32 object-cover rounded"
                      />
                    </div>

                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => handleMoveImage(image.id, 'left')}
                        disabled={index === 0}
                        className="p-1 text-gray-600 hover:text-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Pomakni lijevo"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleMoveImage(image.id, 'right')}
                        disabled={index === images.length - 1}
                        className="p-1 text-gray-600 hover:text-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Pomakni desno"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(image.id)}
                        className="p-1 text-red-600 hover:text-red-800"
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
};

export default ProductImageManagement;