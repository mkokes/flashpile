// Flashpile — hash router (PLAN §6)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import {
  useState,
  useEffect,
  useCallback,
  type ReactNode,
  type MouseEvent,
  type AnchorHTMLAttributes,
} from "react";

export interface RouteMatch {
  path: string;
  params: Record<string, string>;
}

let listeners: Array<() => void> = [];

function notify() {
  for (const fn of listeners) fn();
}

function getHashRoute(): RouteMatch {
  const raw = window.location.hash.slice(1) || "/";
  const [path, query] = raw.split("?") as [string, string | undefined];
  const params: Record<string, string> = {};
  if (query) {
    for (const pair of query.split("&")) {
      const [k, v] = pair.split("=");
      if (k) params[decodeURIComponent(k!)] = decodeURIComponent(v ?? "");
    }
  }
  return { path: path || "/", params };
}

export function useRoute(): RouteMatch {
  const [route, setRoute] = useState<RouteMatch>(getHashRoute);

  useEffect(() => {
    const handler = () => setRoute(getHashRoute());
    window.addEventListener("hashchange", handler);
    listeners.push(handler);
    return () => {
      window.removeEventListener("hashchange", handler);
      listeners = listeners.filter((l) => l !== handler);
    };
  }, []);

  return route;
}

export function navigate(to: string) {
  window.location.hash = to;
  notify();
}

type LinkProps = { to: string; children: ReactNode } & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "onClick"
>;

export function Link({ to, children, ...rest }: LinkProps) {
  const handleClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      navigate(to);
    },
    [to],
  );

  return (
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
