import Image from "next/image";
import type { HeaderProps } from "./HeaderModel";

export default function HeaderView({ transparent = false }: HeaderProps) {
  return (
    <header
      className={`w-full ${
        transparent
          ? "bg-transparent"
          : "border-b border-slate-200 bg-white shadow-sm"
      }`}
      style={
        transparent
          ? { color: "#000000" }
          : { backgroundColor: "#ffffff", color: "#000000" }
      }
    >
      {!transparent && (
        <div className="flex h-1 w-full">
          <div className="flex-1" style={{ backgroundColor: "#ff9933" }} />
          <div className="flex-1" style={{ backgroundColor: "#ffffff" }} />
          <div className="flex-1" style={{ backgroundColor: "#138808" }} />
        </div>
      )}

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-3.5 sm:h-16 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Image
            src="/images/logo/aakashvani-logo.png"
            alt="Akashvani logo"
            width={36}
            height={36}
            quality={100}
            className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
          />
          <div className="min-w-0 leading-tight" style={{ color: "#000000" }}>
            <p className="truncate text-xs font-extrabold tracking-tight sm:text-sm">
              Akashvani • आकाशवाणी
            </p>
            <p className="truncate text-[11px] font-semibold sm:text-xs">
              All India Radio
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
