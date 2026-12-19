import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Logo } from "@/components/brand";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import access from "@/components/auth/playerAccess.module.css";
import s from "./accessTicket.module.css";

type TicketProps = {
  label: string;
  title: string;
  children: ReactNode;
  alert?: boolean;
};

// PlayerAccess has fixed sign-in, registration and recovery headings. Reuse its
// layout and controls while giving each account step its own heading and status.
export function AccessTicket({ label, title, children, alert }: TicketProps) {
  return (
    <div className={`${access.page} ${s.page}`}>
      <header>
        <Link href="/"><Logo size="sm" /></Link>
        <div className={access.switch}>
          <Link href="/support">Need help? <ArrowUpRight size={16} /></Link>
        </div>
      </header>
      <main>
        <div className={access.content}>
          <p className={access.label}>{label}</p>
          <h1>{title}<span>.</span></h1>
          <div className={s.body} role={alert ? "alert" : undefined}>{children}</div>
        </div>
        <aside className={`${access.poster} ${s.ticket}`} aria-hidden="true">
          <div className={access.caption}><span>oneVone Studios</span><span>Access pass</span></div>
          <div className={s.number}>01</div>
          <div className={s.stub}>
            <div className={access.caption}><span>Football esports</span><span>1 vs 1</span></div>
          </div>
        </aside>
      </main>
      <footer>
        <Link href="/how-it-works">Player handbook</Link>
        <Link href="/">Home <ArrowUpRight size={14} /></Link>
      </footer>
    </div>
  );
}

export function TicketLoading() {
  return (
    <AccessTicket label="Account access" title="Loading">
      <p role="status"><Loader2 className="motion-safe:animate-spin" aria-label="Loading" /></p>
    </AccessTicket>
  );
}

export function TicketLink({ href = "/signin", children = "Back to sign in" }: {
  href?: string; children?: ReactNode;
}) {
  return <Link href={href} className={access.submit}>{children} <ArrowUpRight size={18} /></Link>;
}

export function TicketAction({ busy, disabled, onClick, children }: {
  busy: boolean; disabled?: boolean; onClick?: () => void; children: ReactNode;
}) {
  return (
    <button className={access.submit} type={onClick ? "button" : "submit"}
      onClick={onClick} aria-busy={busy} disabled={busy || disabled}>
      {children}
      {busy ? <Loader2 className="motion-safe:animate-spin" size={18} /> : <ArrowUpRight size={18} />}
    </button>
  );
}

type PasswordValues = { password: string; confirmPassword: string };

export function SetupFields({ values, onChange, disabled, error }: {
  values: PasswordValues; onChange: (values: PasswordValues) => void;
  disabled: boolean; error: string;
}) {
  return (
    <>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {(["password", "confirmPassword"] as const).map(name => (
        <div className="space-y-2" key={name}>
          <Label htmlFor={name}>{name === "password" ? "New password" : "Confirm password"}</Label>
          <PasswordInput id={name} autoComplete="new-password" placeholder="••••••••"
            aria-describedby={name === "password" ? "password-hint" : undefined}
            disabled={disabled} value={values[name]}
            onChange={event => onChange({ ...values, [name]: event.target.value })} />
          {name === "password" && (
            <p id="password-hint" className="text-slate-600">
              At least 8 characters, including a letter and a number.
            </p>
          )}
        </div>
      ))}
    </>
  );
}
