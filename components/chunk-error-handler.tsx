"use client";

import { useEffect } from "react";

export function ChunkErrorHandler() {
  useEffect(() => {
    const handleChunkError = (event: ErrorEvent) => {
      const error = event.error;
      
      if (
        error &&
        (error.message?.includes("Loading chunk") ||
          error.message?.includes("ChunkLoadError") ||
          error.name === "ChunkLoadError")
      ) {
        console.warn("Chunk loading error detected, attempting recovery...");
        
        const target = event.target as HTMLElement;
        if (target && "src" in target) {
          const src = (target as any).src;
          if (src && src.includes("_next/static")) {
            const maxRetries = 3;
            let retries = 0;
            
            const retryLoad = () => {
              if (retries < maxRetries) {
                retries++;
                console.log(`Retrying chunk load (attempt ${retries}/${maxRetries})...`);
                
                setTimeout(() => {
                  const script = document.createElement("script");
                  script.src = src;
                  script.onerror = () => {
                    if (retries >= maxRetries) {
                      console.warn("Chunk load failed after retries, reloading page...");
                      window.location.reload();
                    } else {
                      retryLoad();
                    }
                  };
                  script.onload = () => {
                    console.log("Chunk loaded successfully after retry");
                  };
                  document.head.appendChild(script);
                }, 1000 * retries);
              } else {
                console.warn("Max retries reached, reloading page...");
                window.location.reload();
              }
            };
            
            retryLoad();
            event.preventDefault();
            return false;
          }
        }
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      
      if (
        reason &&
        (reason.message?.includes("Loading chunk") ||
          reason.message?.includes("ChunkLoadError") ||
          reason.name === "ChunkLoadError")
      ) {
        console.warn("Chunk loading error in promise rejection, reloading page...");
        event.preventDefault();
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    };

    window.addEventListener("error", handleChunkError, true);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleChunkError, true);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  return null;
}

