"use client";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-white">
        <Image key={images[i]} src={images[i]} alt={alt} fill priority sizes="(max-width:1024px) 100vw, 600px" className="object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} aria-label={`Foto ${k + 1}`} aria-pressed={i === k} className={`relative size-20 overflow-hidden rounded-xl bg-white ring-2 transition ${i === k ? "ring-torra" : "ring-transparent hover:ring-brasa"}`}>
              <Image src={src} alt="" fill sizes="80px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
