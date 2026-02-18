"use client";

import { useEffect } from "react";

export function FontPreloader() {
  useEffect(() => {
    const preloadFont = (href: string, as: string, type: string) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.href = href;
      link.as = as;
      link.type = type;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    };

    preloadFont("/fonts/static/Montserrat-Regular.ttf", "font", "font/ttf");
    preloadFont("/fonts/static/Montserrat-Bold.ttf", "font", "font/ttf");
  }, []);

  return null;
}

