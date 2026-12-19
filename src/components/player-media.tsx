import type { MockPlayer } from "@/lib/data/mock-data";
import Image from "next/image";

export function PlayerAvatar({ player, className = "" }: { player?: MockPlayer; className?: string }) {
  const hasImage = Boolean(player?.image);
  return <span className={`media-avatar ${className}`}>
    {hasImage && <Image src={player?.image ?? ""} alt="" width={64} height={64} unoptimized onError={(event) => { event.currentTarget.hidden = true; const fallback = event.currentTarget.nextElementSibling; fallback?.removeAttribute("hidden"); }} />}
    <span className="media-fallback" hidden={hasImage}>{player?.initials ?? "—"}</span>
  </span>;
}

export function ClubLogo({ src, name }: { src?: string | null; name: string }) {
  const fallback = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return <span className="club-logo">
    {src && <Image src={src} alt="" width={24} height={24} unoptimized onError={(event) => { event.currentTarget.hidden = true; const fallbackElement = event.currentTarget.nextElementSibling; fallbackElement?.removeAttribute("hidden"); }} />}
    <span className="club-logo-fallback" hidden={Boolean(src)}>{fallback}</span>
  </span>;
}
