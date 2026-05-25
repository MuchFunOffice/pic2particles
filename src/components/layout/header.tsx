"use client";

import { Button } from "@/components/ui/button";

interface HeaderProps {
  onImport: () => void;
  hasImage: boolean;
}

export function Header({ onImport, hasImage }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-6 py-3">
      <div className="flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 shadow-[0_0_12px_rgba(120,120,255,0.5)]" />
        <span className="font-medium text-sm text-white/80">Pic2Particles</span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onImport}
          className="text-white/50 hover:text-white/80 hover:bg-white/10 text-xs"
        >
          导入 .p2p
        </Button>
      </div>
    </header>
  );
}
