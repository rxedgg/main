import Image from "next/image";
import type { Product } from "@/lib/storefront-types";

type ProductMediaProps = {
  product: Product;
  priority?: boolean;
  showGallery?: boolean;
};

export function ProductMedia({
  product,
  priority = false,
  showGallery = false
}: ProductMediaProps) {
  const gallery = product.gallery?.length ? product.gallery : [product.image];

  return (
    <div className="product-media-shell">
      <div className="product-media-main">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="product-media-image"
          priority={priority}
          sizes="(max-width: 820px) 100vw, 40vw"
        />
      </div>

      {showGallery && gallery.length > 1 ? (
        <div className="product-thumb-row" aria-label={`${product.name} gallery`}>
          {gallery.map((asset, index) => (
            <div key={`${asset}-${index}`} className="product-thumb">
              <Image
                src={asset}
                alt={`${product.name} view ${index + 1}`}
                fill
                className="product-media-image"
                sizes="120px"
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
