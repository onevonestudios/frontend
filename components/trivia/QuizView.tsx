import Link from "next/link";
import { ArrowUpRight, Check, Trophy, X } from "lucide-react";
import MatchBall from "@/components/landing/MatchBall";
import story from "@/components/landing/story.module.css";
import type { QuizState } from "./OpenQuiz";
import s from "./quiz.module.css";

const letters = ["A", "B", "C", "D"];

function Kickoff(q: QuizState) {
  return (
    <section className={s.hero} data-scene="">
      <div>
        <p className={story.label}>Daily football trivia</p>
        <h1>Five questions.<br /><span className="text-gradient-primary">No timer.</span></h1>
        <p className={s.intro}>Play here or by SMS. Your phone number keeps your score in sync. No account needed.</p>
        {!q.ready ? (
          <p role="status" className="py-8 font-medium">Loading quiz…</p>
        ) : (
          <form onSubmit={q.onStart} className={s.entry}>
            <label htmlFor="trivia-phone">Phone number</label>
            <div>
              <input id="trivia-phone" name="phone" type="tel" autoComplete="tel"
                placeholder="0803 000 0000" value={q.phone} onChange={e => q.setPhone(e.target.value)}
                aria-describedby={q.formError ? "phone-error" : undefined} />
              <button className={story.cta} disabled={q.starting} type="submit">
                {q.starting ? "Starting…" : "Play today’s quiz"} <ArrowUpRight size={18} />
              </button>
            </div>
            {q.formError && <p role="alert" id="phone-error" className={s.error}>{q.formError}</p>}
          </form>
        )}
      </div>
      <div className={s.mark} aria-hidden="true">
        <svg viewBox="0 0 340 400" fill="none">
          <defs>
            <linearGradient id="quiz-ink" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="var(--mint)" />
              <stop offset="1" stopColor="hsl(var(--accent-purple))" />
            </linearGradient>
          </defs>
          <circle cx="170" cy="200" r="160" stroke="currentColor" opacity=".09" strokeDasharray="4 7" />
          <path d="M74 128C74 26 269 16 269 126C269 197 170 186 170 246"
            stroke="url(#quiz-ink)" strokeWidth="66" strokeLinecap="round" />
          <path d="M24 235h32m-16-16v32M292 48l21-21m0 21-21-21"
            stroke="hsl(var(--accent-coral))" strokeWidth="9" strokeLinecap="round" />
        </svg>
        <div data-ball="" className={s.ball}><MatchBall /></div>
      </div>
    </section>
  );
}

function Round(q: QuizState) {
  const { play, selected, answering, confirming } = q;
  const { attempt, question, lastResult, billing } = play ?? {};
  return (
    <section className={s.round} aria-labelledby="quiz-title">
      <p className={story.label}>Daily football trivia</p>
      <h1 id="quiz-title">{attempt?.completed ? "Quiz complete." : "Today’s quiz."}</h1>
      <div className={s.identity}>
        <div>
          <strong>{q.phoneLabel}</strong>
          {billing && <p>{billing.dayCounts
            ? `Today counts · Entry: ${billing.feeCoins} coins`
            : `Practice mode · Balance: ${billing.balanceCoins} coins`}</p>}
        </div>
        <button type="button" onClick={q.clearSession} className="min-h-11 underline underline-offset-4">Change</button>
      </div>
      {billing && !billing.dayCounts && billing.feeCoins > 0 && (
        <button type="button" className={s.unlock} disabled={q.paying} onClick={q.onPay}>
          {q.paying ? "Paying…" : `Make today count (${billing.feeCoins} coins)`}
        </button>
      )}
      <div id={q.liveId} aria-live="polite" aria-atomic="true">
        {lastResult?.correct != null && (
          <p className={lastResult.correct ? s.correct : s.error}>
            {lastResult.correct ? <Check aria-hidden /> : <X aria-hidden />}
            <span><strong>{lastResult.correct ? "Correct!" : "Incorrect."}</strong> {lastResult.explanation}</span>
          </p>
        )}
      </div>
      {!play && <p role="status">Loading today’s quiz…</p>}
      {play && !question && !attempt?.completed && <p role="status">{play.message || "No questions available right now."}</p>}
      {attempt?.completed ? (
        <div className={s.result}>
          <strong className="text-gradient-primary">{attempt.score}</strong> / {attempt.total}
          <p>{billing?.seasonPoints ?? attempt.score} season points · {billing?.qualifiedDays ?? 0} qualifying days</p>
          <p>Next round opens at midnight WAT.</p>
        </div>
      ) : question && attempt && (
        <form onSubmit={q.submit}>
          <div className="flex justify-between text-sm font-semibold">
            <span>Question {question.index + 1} / {attempt.total}</span>
            <span>{attempt.score} pts</span>
          </div>
          <div className={s.progress} aria-hidden="true">
            {Array.from({ length: attempt.total }, (_, i) => (
              <span key={i} className={i < question.index ? "bg-primary" : i === question.index ? "bg-accent-purple" : "bg-muted"} />
            ))}
          </div>
          <fieldset disabled={answering} className={s.options}>
            <legend>{question.stem}</legend>
            {question.options.map((option, i) => (
              <label key={`${question.index}-${i}`}>
                <input className="sr-only" type="radio" name="answer" checked={selected === i} onChange={() => q.choose(i)} />
                <b>{letters[i]}</b>{option}
              </label>
            ))}
          </fieldset>
          <button className={`${story.cta} w-full justify-center`} type="submit" disabled={selected == null || answering}>
            {answering ? "Locking…" : confirming ? `Tap to lock ${letters[selected ?? 0]}` : "Lock answer"}
          </button>
          {confirming && <p role="status" className="mt-3 text-center text-sm">Final answer? Tap again to confirm.</p>}
        </form>
      )}
      {q.formError && <p className={s.error} role="alert">{q.formError}</p>}
    </section>
  );
}

export function QuizView(q: QuizState) {
  return (
    <div className={q.hasSession ? s.playing : s.page}>
      {q.hasSession ? <Round {...q} /> : <Kickoff {...q} />}
      <section className={s.board} aria-labelledby="board-title">
        <p className={story.label}>Season standings</p>
        <h2 id="board-title">{q.seasonName || "Leaderboard"}</h2>
        {q.board.length === 0 ? (
          <p className="flex items-center gap-3 py-5"><Trophy className="text-accent-purple" /> No qualified scores yet.</p>
        ) : (
          <ol>
            {q.board.slice(0, 10).map(row => (
              <li key={row.userId}>
                <b>{row.rank}</b><strong>{row.displayName}</strong>
                <span className="hidden sm:inline">{row.qualifiedDays} days</span>
                <strong>{row.points} pts</strong>
              </li>
            ))}
          </ol>
        )}
      </section>
      <aside className={s.note}>
        <p>Text <strong>PLAY</strong> to play by SMS. <strong>STOP</strong> cancels future airtime charges. You keep the coins you’ve bought.</p>
        <Link href="/trivia/fc">FC player knockout <ArrowUpRight size={16} /></Link>
        <p>Separate competition · Account required</p>
      </aside>
    </div>
  );
}
