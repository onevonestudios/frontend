"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

function socketBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
}

export interface SpectatorChatSocketPayload {
    id: string;
    kind: "TEXT" | "EMOJI";
    text: string | null;
    emoji: string | null;
    displayLabel: string | null;
    spectatorId: string;
    createdAt: string;
}

export interface SpectatorPollSocketPayload {
    votesPlayer1: number;
    votesPlayer2: number;
    totalVotes: number;
    percentPlayer1: number;
    percentPlayer2: number;
}

export function useSpectatorSocket(
    matchId: string | undefined,
    spectatorId: string | null,
    handlers: {
        onChat?: (msg: SpectatorChatSocketPayload) => void;
        onPoll?: (p: SpectatorPollSocketPayload) => void;
    },
) {
    const [connected, setConnected] = useState(false);
    const socketRef = useRef<Socket | null>(null);
    const handlersRef = useRef(handlers);
    handlersRef.current = handlers;

    useEffect(() => {
        if (!matchId || !spectatorId) return;

        const socket = io(`${socketBaseUrl()}/spectator`, {
            auth: { matchId, spectatorId },
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 8,
            reconnectionDelay: 1000,
        });

        socket.on("connect", () => setConnected(true));
        socket.on("disconnect", () => setConnected(false));
        socket.on("spectator:chat", (msg: SpectatorChatSocketPayload) => {
            handlersRef.current.onChat?.(msg);
        });
        socket.on("spectator:poll", (p: SpectatorPollSocketPayload) => {
            handlersRef.current.onPoll?.(p);
        });

        socketRef.current = socket;
        return () => {
            socket.disconnect();
            socketRef.current = null;
            setConnected(false);
        };
    }, [matchId, spectatorId]);

    return { connected, socket: socketRef.current };
}
