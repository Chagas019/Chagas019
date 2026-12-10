import Image from "next/image";
import type { Product } from "@/data/products";

/** Foto real do produto (recorte da embalagem quando existe). O pai define o tamanho (relative + altura). */
export function ProductImage({ product, className = "", sizes = "300px", photo = false, priority = false }: { product: Product; className?: string; sizes?: string; photo?: boolean; priority?: boolean }) {
  const src = !photo && product.cutout ? product.cutout : product.image;
  const isCut = src === product.cutout;
  return (
    <div className={`relative ${className}`}>
      <Image src={src} alt={product.name} fill sizes={sizes} priority={priority} className={isCut ? "object-contain drop-shadow-[0_18px_18px_rgba(36,19,13,.3)]" : "rounded-2xl object-contain mix-blend-multiply"} />
    </div>
  );
}
