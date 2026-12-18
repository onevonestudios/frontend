import { expect, it } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Transactions, WalletSummary, Withdrawals } from "./WalletBoard";

it("shows the available coins and disables purchases without Stripe", () => {
  const html = render(<WalletSummary balance={1345} canBuy={false} />);
  expect(html).toContain("1,345");
  expect(html).toContain("1 coin = ₦1");
  expect(html).toContain("disabled");
  expect(html).toContain("Withdraw");
  expect(render(<WalletSummary loading balance={0} />)).toContain("Loading balance");
  expect(render(<WalletSummary failed balance={0} />)).toContain("Balance unavailable");
});

const createdAt = "2026-12-16T00:00:00Z";

it("distinguishes credits and debits and keeps zero balances visible", () => {
  const html = render(<Transactions items={[
    { id: "a", createdAt, type: "PRIZE", amountCoins: 25, balanceCoinsAfter: null },
    { id: "b", createdAt, type: "ENTRY", amountCoins: -25, balanceCoinsAfter: 0, metadata: { description: "Winter cup" } },
  ]} />);
  for (const value of ["+25 coins", "-25 coins", "Winter cup", "Balance: 0 coins", "Balance: —"]) {
    expect(html).toContain(value);
  }
});

it("keeps rejection reasons visible and distinguishes errors from empty activity", () => {
  const item = { id: "1", createdAt, amountCoins: 1, method: "paypal", status: "REJECTED", rejectionReason: "Invalid account" };
  expect(render(<Withdrawals items={[item]} />)).toContain("Invalid account");
  expect(render(<Withdrawals items={[]} failed />)).toContain('role="alert"');
  expect(render(<Transactions items={[]} />)).toContain("No transactions yet");
});
