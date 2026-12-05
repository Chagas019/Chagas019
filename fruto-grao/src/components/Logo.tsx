import Link from "next/link";
import Image from "next/image";

/** Selo oficial da Fruto Grão Coffee (arquivo do site da marca). */
export function Logo({ light = false, size = 52 }: { light?: boolean; size?: number }) {
  return (
    <Link href="/" aria-label="Fruto Grão Coffee, página inicial" className="group inline-flex items-center gap-3">
      <Image
        src={light ? "/img/logo-white-256.png" : "/img/logo-black-512.png"}
        alt=""
        width={size}
        height={size}
        priority
        className="transition-transform duration-700 ease-(--ease-estrada) group-hover:rotate-[-12deg]"
      />
      <span className={`hidden leading-none sm:block ${light ? "text-creme" : "text-torra"}`}>
        <span className="block text-lg font-extrabold uppercase tracking-tight">Fruto Grão</span>
        <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.22em] opacity-60">Coffee · Orizânia-MG</span>
      </span>
    </Link>
  );
}
