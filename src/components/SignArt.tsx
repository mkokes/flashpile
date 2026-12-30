// Flashpile — sign artwork image with alt and lazy loading
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

interface SignArtProps {
  file: string;
  alt: string;
  name?: string;
}

export function SignArt({ file, alt, name }: SignArtProps) {
  return <img src={`/signs/${file}`} alt={alt} loading="lazy" className="sign-art" title={name} />;
}
