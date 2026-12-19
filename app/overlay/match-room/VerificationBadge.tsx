import styles from "./broadcast.module.css";

export type OverlayPayload = { roomCode: string; verificationCode: string };

export function VerificationBadge({ data, error }: { data?: OverlayPayload | null; error?: string | null }) {
    return (
        <div className={styles.overlay}>
            {error ? (
                <p role="alert" className="p-4 text-sm text-rose-200">{error}</p>
            ) : !data ? (
                <p role="status" className="p-4 text-sm text-white">Loading…</p>
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs font-bold text-white">
                        <span>oneVone Verify<span className="text-[#13c5a1]">.</span></span>
                        <span className="rounded-full bg-[#e3d8ff] px-2 py-1 text-[#101d30]">Room {data.roomCode}</span>
                    </div>
                    <div className="border-t border-dashed border-white/40 px-4 py-2 text-center text-3xl font-extrabold tabular-nums tracking-[.12em] text-[#baf4e8]">
                        {data.verificationCode}
                    </div>
                </>
            )}
        </div>
    );
}
