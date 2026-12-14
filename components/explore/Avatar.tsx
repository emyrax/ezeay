"use client";

import { useState } from "react";
import { getAvatarUrl } from "../../lib/dicebear";
import { useThemeColors } from "../../hooks/useTheme";

interface AvatarProps {
  uid: string;
  src?: string | null;
  size?: number;
}

export default function Avatar({ uid, src, size = 40 }: AvatarProps) {
  const theme = useThemeColors();
  const [failed, setFailed] = useState(false);
  const resolved =
    src && !failed ? src : getAvatarUrl(uid || "yuinx-scholar");

  return (
    <img
      src={resolved}
      alt=""
      width={size}
      height={size}
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        flexShrink: 0,
        border: `1px solid ${theme.border}`,
        background: theme.surfaceAlt,
      }}
    />
  );
}
