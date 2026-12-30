// Flashpile — icon button (text label with optional symbol)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { ReactNode, ButtonHTMLAttributes } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  label: ReactNode;
  variant?: "primary" | "default";
}

export function IconButton({
  icon,
  label,
  variant = "default",
  className = "",
  ...rest
}: IconButtonProps) {
  const cls = ["icon-btn", variant === "primary" ? "icon-btn-primary" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={cls} {...rest}>
      {icon && <span className="icon-btn-icon">{icon}</span>}
      <span className="icon-btn-label">{label}</span>
    </button>
  );
}
