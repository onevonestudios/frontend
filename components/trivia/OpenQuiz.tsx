"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { QuizView } from "./QuizView";
import {
    useAnswerTriviaByPhoneMutation,
    useGetTriviaLeaderboardQuery,
    useGetTriviaPhoneTodayQuery,
    useGetTriviaSeasonsQuery,
    useStartTriviaByPhoneMutation,
    useUnlockTriviaByPhoneMutation,
    type TriviaToday,
} from "@/lib/redux/features/trivia/triviaApiSlice";

const SESSION_KEY = "onevone-trivia-play";

function apiMessage(err: unknown, fallback: string) {
    const message = (err as { data?: { message?: string | string[] } })?.data?.message;
    if (Array.isArray(message)) return message[0] || fallback;
    return message || fallback;
}

function useOpenQuiz() {
    const liveId = useId();
    const [token, setToken] = useState<string | null>(null);
    const [phoneLabel, setPhoneLabel] = useState<string | null>(null);
    const [ready, setReady] = useState(false);
    const [phone, setPhone] = useState("");
    const [play, setPlay] = useState<TriviaToday | null>(null);
    const [selected, setSelected] = useState<number | null>(null);
    const [confirming, setConfirming] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const { data: seasons = [] } = useGetTriviaSeasonsQuery();
    const openSeason = seasons.find((s) => s.pack === "OPEN" && s.status === "OPEN") ?? seasons.find((s) => s.pack === "OPEN");
    const { data: board = [] } = useGetTriviaLeaderboardQuery(openSeason?.id ?? "", { skip: !openSeason?.id });
    const { data: resumed, error: resumeError } = useGetTriviaPhoneTodayQuery(token ?? "", { skip: !token });
    const [start, { isLoading: starting }] = useStartTriviaByPhoneMutation();
    const [answer, { isLoading: answering }] = useAnswerTriviaByPhoneMutation();
    const [pay, { isLoading: paying }] = useUnlockTriviaByPhoneMutation();

    useEffect(() => {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            if (raw) {
                const saved = JSON.parse(raw) as { token?: string; phone?: string };
                if (saved.token) {
                    setToken(saved.token);
                    setPhoneLabel(saved.phone ?? null);
                }
            }
        } catch {
            sessionStorage.removeItem(SESSION_KEY);
        }
        setReady(true);
    }, []);

    useEffect(() => {
        if (resumed) setPlay(resumed);
    }, [resumed]);

    function clearSession() {
        sessionStorage.removeItem(SESSION_KEY);
        setToken(null);
        setPhoneLabel(null);
        setPlay(null);
        setFormError(null);
    }

    useEffect(() => {
        const status = (resumeError as { status?: number } | undefined)?.status;
        if (status === 401) clearSession();
    }, [resumeError]);

    useEffect(() => {
        setSelected(null);
        setConfirming(false);
    }, [play?.question?.index, play?.attempt?.id, play?.attempt?.currentIndex]);

    async function onStart(e: FormEvent) {
        e.preventDefault();
        setFormError(null);
        const digits = phone.replace(/\D/g, "");
        if (digits.length < 10) {
            setFormError("Enter the phone number you want this score saved to.");
            return;
        }
        try {
            const result = await start({ phone: digits }).unwrap();
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: result.token, phone: result.phone }));
            setToken(result.token);
            setPhoneLabel(result.phone);
            setPlay(result.play);
        } catch (err) {
            setFormError(apiMessage(err, "Could not start today’s quiz."));
        }
    }

    async function onLock() {
        if (!token || selected == null) return;
        setFormError(null);
        try {
            const next = await answer({ token, displayIndex: selected }).unwrap();
            setPlay(next);
        } catch (err) {
            setFormError(apiMessage(err, "Could not lock that answer."));
        }
    }

    async function onPay() {
        if (!token) return;
        setFormError(null);
        try {
            const next = await pay(token).unwrap();
            setPlay(next);
        } catch (err) {
            setFormError(apiMessage(err, "Could not pay today’s entry."));
        }
    }

    return {
        liveId, ready, hasSession: Boolean(token), phone, setPhone, phoneLabel,
        play, selected, confirming, formError, starting, answering, paying,
        board, seasonName: openSeason?.name, onStart, onPay, clearSession,
        choose(index: number) {
            setSelected(index);
            setConfirming(false);
        },
        submit(event: FormEvent) {
            event.preventDefault();
            if (selected == null || answering) return;
            if (!confirming) {
                setConfirming(true);
                return;
            }
            void onLock();
        },
    };
}

export type QuizState = ReturnType<typeof useOpenQuiz>;

export function OpenQuiz() {
    const quiz = useOpenQuiz();
    return <QuizView {...quiz} />;
}
