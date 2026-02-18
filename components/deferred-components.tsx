"use client";

import dynamic from "next/dynamic";

const Chatbot = dynamic(() => import("@/components/Chatbot"), { ssr: false });
const ChallengeQuoteSticky = dynamic(() => import("@/components/Home/ChallengeQuoteSticky").then(m => ({ default: m.ChallengeQuoteSticky })), { ssr: false });

export function DeferredComponents() {
  return (
    <>
      <Chatbot />
      <ChallengeQuoteSticky />
    </>
  );
}

