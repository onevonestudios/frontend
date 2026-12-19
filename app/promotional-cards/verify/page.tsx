"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useGetPromotionalCardVerificationQuery } from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { normalizeCode, VerificationTicket } from "./VerificationTicket";

function PromotionalCardVerifyContent() {
  const code = normalizeCode(useSearchParams().get("code"));
  const { currentData, isFetching, isError } = useGetPromotionalCardVerificationQuery(code, { skip: !code });
  return <VerificationTicket code={code} data={currentData} loading={isFetching} failed={isError} />;
}

export default function PromotionalCardVerifyPage() {
  return (
    <Suspense fallback={<div role="status" className="grid min-h-dvh place-items-center bg-white">Loading pass…</div>}>
      <PromotionalCardVerifyContent />
    </Suspense>
  );
}
