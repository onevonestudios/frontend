import { ArrowDownLeft, ArrowUpRight, Coins, CreditCard, Plus, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import type { WalletTransaction, WithdrawalRequest } from "@/lib/redux/features/wallet/walletApiSlice";
import s from "./wallet.module.css";

export function formatCoins(value: number) {
  return `${value.toLocaleString("en-US")} ${Math.abs(value) === 1 ? "coin" : "coins"}`;
}

type State = { loading: boolean; failed: boolean };

export function WalletSummary({ balance, loading, failed, canBuy, buy, withdraw }: State & {
  balance: number; canBuy: boolean; buy: () => void; withdraw: () => void;
}) {
  return (
    <div className={s.summary}>
      <section className={s.balance}>
        <h2><Coins size={18} /> Available balance</h2>
        {loading ? <p role="status">Loading balance…</p> : failed ? <p role="alert">Balance unavailable</p>
          : <strong>{balance.toLocaleString("en-US")} <small>{balance === 1 ? "coin" : "coins"}</small></strong>}
        <div>
          <button disabled={!canBuy} onClick={buy}><Plus size={17} /> Buy coins</button>
          <button onClick={withdraw} disabled={loading || failed}>Withdraw <ArrowUpRight size={17} /></button>
        </div>
      </section>
      <section className={s.rate}>
        <h2><CreditCard size={18} /> Payment methods</h2>
        <p>{canBuy ? "Buy coins by credit or debit card through Stripe." : "Card purchases are currently unavailable."} Withdraw to PayPal or Venmo.</p>
        <strong><ShieldCheck size={19} /> 1 coin = ₦1</strong>
      </section>
    </div>
  );
}

const labels: Record<string, string> = {
  LEAGUE_ENTRY: "League entry fee", ENTRY: "Competition entry", DEPOSIT: "Coin purchase",
  MINT: "Coin mint", PAYOUT: "Prize payout", PRIZE: "Prize credit", WITHDRAWAL: "Withdrawal",
  CONVERSION: "Conversion", REFUND: "Refund", ADJUSTMENT: "Admin adjustment",
  MARKETPLACE_SELL_CREDIT: "Marketplace sale", MARKETPLACE_BUY_DEBIT: "Marketplace purchase",
};

function Timestamp({ date }: { date: string }) {
  return <time dateTime={date}>{format(new Date(date), "MMM d, yyyy · HH:mm")}</time>;
}

export function Transactions({ items, loading, failed }: State & { items: WalletTransaction[] }) {
  return (
    <section className={s.activity}>
      <h2>Transaction history<span>.</span></h2>
      {loading ? <p role="status">Loading transactions…</p>
        : failed ? <p role="alert">Couldn’t load transactions.</p>
        : !items.length ? <p>No transactions yet. Coin purchases and entry fees will appear here.</p>
        : <ul>{items.map(tx => {
          const credit = tx.amountCoins >= 0;
          const Icon = credit ? ArrowDownLeft : ArrowUpRight;
          return (
            <li key={tx.id} data-credit={credit}>
              <Icon aria-hidden size={38} />
              <div>
                <strong>{labels[tx.type] ?? tx.type}</strong>
                <Timestamp date={tx.createdAt} />
                {tx.metadata?.description && <p>{tx.metadata.description}</p>}
              </div>
              <div>
                <strong>{credit ? "+" : "-"}{formatCoins(Math.abs(tx.amountCoins))}</strong>
                <p>Balance: {tx.balanceCoinsAfter == null ? "—" : formatCoins(tx.balanceCoinsAfter)}</p>
              </div>
            </li>
          );
        })}</ul>}
    </section>
  );
}

export function Withdrawals({ items, loading, failed }: State & { items: WithdrawalRequest[] }) {
  return (
    <section className={s.activity}>
      <h2>Withdrawal requests<span>.</span></h2>
      {loading ? <p role="status">Loading withdrawals…</p>
        : failed ? <p role="alert">Couldn’t load withdrawal requests.</p>
        : !items.length ? <p>No withdrawal requests yet. Track the status of your payouts here.</p>
        : <ul>{items.map(req => (
          <li key={req.id}>
            <div>
              <strong>{formatCoins(req.amountCoins)}</strong>
              <p>{req.method === "paypal" ? "PayPal" : req.method === "venmo" ? "Venmo" : req.method}</p>
              <Timestamp date={req.createdAt} />
            </div>
            <div>
              <span data-status={req.status}>{req.status}</span>
              {req.status === "REJECTED" && <p>{req.rejectionReason}</p>}
            </div>
          </li>
        ))}</ul>}
    </section>
  );
}
