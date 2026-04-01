"use client";

import dynamic from "next/dynamic";

const SupportChatWidgetWrapper = dynamic(
  () =>
    import("@/components/support/SupportChatWidgetWrapper").then(
      (m) => m.SupportChatWidgetWrapper,
    ),
  { ssr: false },
);

export function DeferredSupportChatWidget() {
  return <SupportChatWidgetWrapper />;
}
