import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
}

/**
 * SortTrace geometric brand mark rendered from the static PNG app icon.
 */
export function SortTraceLogo({ className }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt=""
      aria-hidden="true"
      width={64}
      height={64}
      className={cn("h-7 w-7 shrink-0 rounded-[22%] object-cover select-none", className)}
    />
  );
}

export { SortTraceLogo as BrandCubeLogo };
