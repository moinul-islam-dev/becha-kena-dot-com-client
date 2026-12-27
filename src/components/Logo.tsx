import { Store } from "lucide-react";
import Link from "next/link";

export function Logo({
  showSubtitle = true,
  className = "",
  onClick,
}: {
  showSubtitle?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="BechaKena.com home"
      className={`inline-flex shrink-0 items-center gap-2.5 select-none ${className}`}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground shadow-sm transition-transform duration-300 group-data-[scrolled=true]:scale-90">
        <Store className="h-5 w-5" />
      </span>
      <span className="flex flex-col justify-center">
        <span className="whitespace-nowrap font-heading text-xl font-extrabold leading-none tracking-tight text-foreground">
          BechaKena.com
        </span>
        {showSubtitle && (
          <span className="mt-1 whitespace-nowrap text-[10px] font-semibold leading-none tracking-wide text-muted-foreground">
            Buy &amp; Sell Within Your Community
          </span>
        )}
      </span>
    </Link>
  );
}
