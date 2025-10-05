import { ImageResponse } from 'next/og'
import { productService } from '@/services/productService'

export const alt = 'Proizvod'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image({ 
  params 
}: { 
  params: Promise<{ categorySlug: string; productSlug: string }> 
}) {
  const { productSlug } = await params;
  const product = await productService.getProductBySlug(productSlug);

  if (!product?.primaryImageUrl) {
    return new ImageResponse(
      <div style={{ display: 'none' }} />,
      { ...size }
    );
  }

  return new ImageResponse(
    (
      <img
        src={product.primaryImageUrl}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    ),
    { ...size }
  );
}