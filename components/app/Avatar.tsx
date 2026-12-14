"use client";

import { getAvatarUrl } from "../../lib/dicebear";

interface AvatarProps {
  uid: string;
  photoURL?: string | null;
  size?: number;
  alt?: string;
}

export default function Avatar({ uid, photoURL, size = 44, alt = "" }: AvatarProps) {
  const src = photoURL || getAvatarUrl(uid);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        objectFit: "cover",
        flexShrink: 0,
        background: "rgba(148, 163, 184, 0.2)",
      }}
    />
  );
}
