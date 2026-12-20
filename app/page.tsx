import { Suspense } from "react";
import RoastBattleApp from "@/components/RoastBattleApp";

function LoadingFallback() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#07040d] text-purple-200">
      <div className="text-center">
        <div className="text-4xl animate-pulse">💀</div>
        <p className="mt-3 text-xs uppercase tracking-widest text-purple-300/70">
          Loading Roast Battle...
        </p>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <RoastBattleApp />
    </Suspense>
  );
}
