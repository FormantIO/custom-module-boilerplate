"use client";

import dynamic from "next/dynamic";

const DeviceInfo = dynamic(() => import("@/components/DeviceInfo"), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <DeviceInfo />
    </main>
  );
}
