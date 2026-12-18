import { ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import s from "./room.module.css";

interface RoomPassProps {
  code: string;
  joining: boolean;
  onChange: (code: string) => void;
  onJoin: () => void;
}

export function RoomPass({ code, joining, onChange, onJoin }: RoomPassProps) {
  const disabled = joining || code.length !== 6;
  return (
    <div className={s.pass}>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) onJoin();
      }}>
        <label htmlFor="room-code">Room code</label>
        <p>Enter the six characters from your match invite.</p>
        <div className={s.controls}>
          <Input
            id="room-code"
            value={code}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            placeholder="••••••"
            maxLength={6}
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="submit" disabled={disabled}>
            {joining ? <>Joining <Loader2 className="animate-spin" /></> : <>Join room <ArrowUpRight /></>}
          </Button>
        </div>
      </form>
      <aside aria-label="Match instructions">
        <h2>From kickoff to result</h2>
        <ol>
          <li>Join up to 10 minutes before kickoff.</li>
          <li>Wait for your opponent and finish setup.</li>
          <li>Report the score and submit any required proof.</li>
        </ol>
      </aside>
    </div>
  );
}
