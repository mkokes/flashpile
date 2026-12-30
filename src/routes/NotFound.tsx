// Flashpile — NotFound (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";

export function NotFound() {
  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <p>
        <Link to="/">Go home</Link>
      </p>
    </main>
  );
}
