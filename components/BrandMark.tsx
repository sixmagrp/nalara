import Image from "next/image";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/** Shared NALARA mascot mark used wherever the brand logo is shown. */
export default function BrandMark({ size = 40, className = "" }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-white ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/icons/icon-512x512.png"
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
