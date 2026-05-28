"use client";

export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-3">
      <div className="flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-pink-400 shadow-[0_0_12px_rgba(79,195,247,0.5)]" />
        <span className="font-medium text-sm text-white">Pic2Particles</span>
      </div>
    </header>
  );
}
