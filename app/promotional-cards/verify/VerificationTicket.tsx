import Link from "next/link";
import { Loader2, ScanLine, ShieldCheck, XCircle } from "lucide-react";
import type { PromotionalCardVerifyResult } from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";

export function normalizeCode(value: string | null) {
  const code = value?.trim().toUpperCase() ?? "";
  return /^[A-Z0-9]{10}$/.test(code) ? code : "";
}

type Props = {
  code: string;
  loading?: boolean;
  failed?: boolean;
  data?: PromotionalCardVerifyResult;
};

function Result({ code, loading, failed, data }: Props) {
  if (!code) {
    return (
      <>
        <ScanLine size={44} />
        <p>Scan your pass QR code or add <code className="break-all font-semibold">?code=XXXXXXXXXX</code> to the URL using your 10-character code.</p>
      </>
    );
  }
  if (loading) return <p role="status" className="flex gap-3"><Loader2 className="animate-spin" /> Checking code…</p>;
  if (failed || !data) return <p role="alert">Could not verify. Try again later.</p>;
  if (!data.valid) return <><XCircle size={44} /><p role="alert">Unknown or invalid code</p></>;
  return (
    <>
      <ShieldCheck size={44} />
      <h2 className="text-2xl font-bold tracking-tight">Verified pass</h2>
      <p className="font-mono tracking-widest">{code}</p>
      <dl className="grid w-full grid-cols-[auto_1fr] gap-3 border-y border-[#101d30]/20 py-5 text-left text-sm [&>dd]:break-words [&>dd]:text-right [&>dd]:font-bold">
        <dt>Skill tier</dt><dd>{data.skillTier}</dd>
        <dt>Division</dt><dd>{data.tierType}</dd>
        <dt>Status</dt><dd>{data.status}</dd>
        <dt>Source</dt><dd>{data.provenance}</dd>
      </dl>
      <p className="text-sm">This pass confirms eligibility only. It does not reduce league entry fees.</p>
    </>
  );
}

export function VerificationTicket(props: Props) {
  return (
    <main className="grid min-h-dvh place-items-center bg-white px-5 py-12 text-center font-display text-[#101d30]">
      <div className="w-full min-w-0 max-w-lg">
        <p className="text-xs font-bold uppercase tracking-[.16em]">oneVoneStudios</p>
        <h1 className="mb-8 mt-3 text-4xl font-extrabold tracking-[-.065em] sm:text-5xl">
          Pass verification<span className="text-primary">.</span>
        </h1>
        <section className="overflow-hidden rounded-3xl bg-[#e8e2ff]">
          <div className="flex flex-col items-center gap-4 bg-[#c4f7eb] p-6 sm:p-9">
            <Result {...props} />
          </div>
          <div className="relative flex flex-wrap items-center justify-center gap-6 border-t-2 border-dashed border-[#101d30]/25 p-5 text-sm font-bold before:absolute before:-left-3 before:-top-3 before:size-6 before:rounded-full before:bg-white after:absolute after:-right-3 after:-top-3 after:size-6 after:rounded-full after:bg-white">
            <Link className="rounded-full bg-[#101d30] px-6 py-3 text-white hover:bg-slate-700" href="/dashboard/promotional-cards">My passes</Link>
            <Link className="hover:underline" href="/">Home</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
