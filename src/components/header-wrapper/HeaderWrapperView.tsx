"use client";

import HeaderView from "@/components/header/HeaderView";
import { useHeaderWrapper } from "./HeaderWrapperController";

export default function HeaderWrapperView() {
  const { mode } = useHeaderWrapper();

  if (mode === "hidden") {
    return null;
  }

  if (mode === "transparent") {
    return (
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <div className="pointer-events-auto">
          <HeaderView transparent />
        </div>
      </div>
    );
  }

  return <HeaderView transparent={false} />;
}
