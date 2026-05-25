"use client";

interface FooterProps {
  particleCount: number;
  imageName: string;
}

export function Footer({ particleCount, imageName }: FooterProps) {
  if (particleCount === 0) return null;

  return (
    <footer className="flex items-center px-6 py-2 text-xs text-white/25 gap-5">
      <span>{particleCount.toLocaleString()} 粒子</span>
      {imageName && <span>{imageName}</span>}
    </footer>
  );
}
