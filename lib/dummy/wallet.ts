/**
 * Dummy data for /wallet page when real data is unavailable.
 * Gated by isDummyDataEnabled() - never used in production.
 */

import type { WalletBalance, WalletTransaction, WalletTransactionsResult } from "@/lib/redux/features/wallet/walletApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

/** Dummy wallet balance (current balance reflects last transaction's balanceCentsAfter) */
export const DUMMY_WALLET_BALANCE_CENTS = 145_450; // $1454.50

/** Dummy wallet transactions, most recent first. balanceCentsAfter runs backward chronologically. */
export const DUMMY_WALLET_TRANSACTIONS: WalletTransaction[] = [
    {
        id: "tx-1",
        userId: "dummy-user-id",
        amountCents: -500,
        type: "LEAGUE_ENTRY",
        referenceType: "REGISTRATION",
        referenceId: "reg-elite-q2",
        balanceCentsAfter: 12_450,
        createdAt: daysAgo(1).toISOString(),
        metadata: { description: "Elite Division – 2026 Q2", leagueName: "Elite Division - Season 4" },
    },
    {
        id: "tx-2",
        userId: "dummy-user-id",
        amountCents: 25_000,
        type: "PAYOUT",
        referenceType: "CHAMPIONS_LEAGUE",
        referenceId: "cl-payout-1",
        balanceCentsAfter: 12_950,
        createdAt: daysAgo(3).toISOString(),
        metadata: { description: "Champions League Prize – 3rd Place", leagueName: "Elite Series 2026 Q1" },
    },
    {
        id: "tx-3",
        userId: "dummy-user-id",
        amountCents: -500,
        type: "LEAGUE_ENTRY",
        referenceType: "REGISTRATION",
        referenceId: "reg-pro-q1",
        balanceCentsAfter: -12_050,
        createdAt: daysAgo(5).toISOString(),
        metadata: { description: "Pro League – 2026 Q1", leagueName: "Pro League - Season 3" },
    },
    {
        id: "tx-4",
        userId: "dummy-user-id",
        amountCents: 5_000,
        type: "REFUND",
        referenceType: "REGISTRATION",
        referenceId: "reg-refund-1",
        balanceCentsAfter: -11_550,
        createdAt: daysAgo(7).toISOString(),
        metadata: { description: "Refund – League cancelled" },
    },
    {
        id: "tx-5",
        userId: "dummy-user-id",
        amountCents: -15_000,
        type: "WITHDRAWAL",
        referenceType: null,
        referenceId: null,
        balanceCentsAfter: -16_550,
        createdAt: daysAgo(10).toISOString(),
        metadata: { description: "Withdrawal to PayPal" },
    },
    {
        id: "tx-6",
        userId: "dummy-user-id",
        amountCents: 50_000,
        type: "DEPOSIT",
        referenceType: null,
        referenceId: null,
        balanceCentsAfter: -1_550,
        createdAt: daysAgo(12).toISOString(),
        metadata: { description: "Card deposit" },
    },
    {
        id: "tx-7",
        userId: "dummy-user-id",
        amountCents: 10_000,
        type: "DEPOSIT",
        referenceType: null,
        referenceId: null,
        balanceCentsAfter: -51_550,
        createdAt: daysAgo(15).toISOString(),
        metadata: { description: "Card deposit" },
    },
    {
        id: "tx-8",
        userId: "dummy-user-id",
        amountCents: -500,
        type: "LEAGUE_ENTRY",
        referenceType: "REGISTRATION",
        referenceId: "reg-adv-q4",
        balanceCentsAfter: -61_550,
        createdAt: daysAgo(18).toISOString(),
        metadata: { description: "Advanced Tier – 2025 Q4", leagueName: "Advanced Tier - Season 2" },
    },
    {
        id: "tx-9",
        userId: "dummy-user-id",
        amountCents: 3_000,
        type: "PAYOUT",
        referenceType: "LEAGUE",
        referenceId: "league-payout-1",
        balanceCentsAfter: -61_050,
        createdAt: daysAgo(21).toISOString(),
        metadata: { description: "League prize – 2nd Place", leagueName: "Advanced Tier - Season 2" },
    },
    {
        id: "tx-10",
        userId: "dummy-user-id",
        amountCents: 25_000,
        type: "DEPOSIT",
        referenceType: null,
        referenceId: null,
        balanceCentsAfter: -64_050,
        createdAt: daysAgo(25).toISOString(),
        metadata: { description: "Card deposit" },
    },
];

/**
 * Returns dummy wallet balance when dummy data is enabled.
 */
export function getDummyWallet(): WalletBalance {
    return {
        balanceCents: DUMMY_WALLET_BALANCE_CENTS,
    };
}

/**
 * Returns dummy wallet transactions when dummy data is enabled.
 */
export function getDummyWalletTransactions(limit = 50, offset = 0): WalletTransactionsResult {
    const items = DUMMY_WALLET_TRANSACTIONS.slice(offset, offset + limit);
    return {
        items,
        total: DUMMY_WALLET_TRANSACTIONS.length,
    };
}
