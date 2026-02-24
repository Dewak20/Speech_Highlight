"use client";

import { useState, useCallback, useRef, useEffect } from 'react';

// ── Types ──────────────────────────────────────────────────────────
export interface WordError {
    word: string;
    count: number;
}

export interface SessionResult {
    id: string;
    date: string;
    mode: 'practice' | 'speed-run' | 'relay';
    targetText: string;
    wpm: number;
    accuracy: number;
    totalWords: number;
    matchedWords: number;
    errorWords: WordError[];
    elapsedTime: number;
    penaltyCount: number;
}

export interface UseSessionStatsReturn {
    wpm: number;
    accuracy: number;
    errorWords: WordError[];
    sessionHistory: SessionResult[];
    trackWord: (wordIndex: number, isError: boolean, word: string) => void;
    updateLiveStats: (matchedWords: number, totalWords: number, elapsedSeconds: number) => void;
    saveSession: (result: Omit<SessionResult, 'id' | 'date' | 'errorWords' | 'wpm' | 'accuracy'>) => void;
    clearHistory: () => void;
    reset: () => void;
}

const STORAGE_KEY = 'speech-highlight-sessions';
const MAX_HISTORY = 50;

const loadHistory = (): SessionResult[] => {
    if (typeof window === 'undefined') return [];
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

const saveHistory = (history: SessionResult[]) => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
    } catch {
        // localStorage full, silently ignore
    }
};

/**
 * Hook for tracking reading session statistics:
 * - Live WPM and accuracy
 * - Per-word error tracking
 * - Session history persistence via localStorage
 */
export const useSessionStats = (): UseSessionStatsReturn => {
    const [wpm, setWpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [sessionHistory, setSessionHistory] = useState<SessionResult[]>([]);

    // Track per-word errors
    const errorMapRef = useRef<Map<string, number>>(new Map());
    const [errorWords, setErrorWords] = useState<WordError[]>([]);

    // Load history on mount
    useEffect(() => {
        setSessionHistory(loadHistory());
    }, []);

    const trackWord = useCallback((_wordIndex: number, isError: boolean, word: string) => {
        if (isError && word) {
            const map = errorMapRef.current;
            const cleanWord = word.toLowerCase();
            map.set(cleanWord, (map.get(cleanWord) || 0) + 1);
            setErrorWords(
                Array.from(map.entries())
                    .map(([w, count]) => ({ word: w, count }))
                    .sort((a, b) => b.count - a.count)
            );
        }
    }, []);

    const updateLiveStats = useCallback((matchedWords: number, totalWords: number, elapsedSeconds: number) => {
        // WPM: words per minute
        const minutes = elapsedSeconds / 60;
        const currentWpm = minutes > 0 ? Math.round(matchedWords / minutes) : 0;
        setWpm(currentWpm);

        // Accuracy: matched / total attempted (not total target)
        const acc = totalWords > 0
            ? Math.round((matchedWords / totalWords) * 100)
            : 100;
        setAccuracy(Math.min(100, acc));
    }, []);

    const saveSession = useCallback((result: Omit<SessionResult, 'id' | 'date' | 'errorWords' | 'wpm' | 'accuracy'>) => {
        const minutes = result.elapsedTime / 60;
        const sessionWpm = minutes > 0 ? Math.round(result.matchedWords / minutes) : 0;
        const sessionAccuracy = result.totalWords > 0
            ? Math.round((result.matchedWords / result.totalWords) * 100)
            : 100;

        const session: SessionResult = {
            ...result,
            id: Date.now().toString(36) + Math.random().toString(36).slice(2),
            date: new Date().toISOString(),
            wpm: sessionWpm,
            accuracy: Math.min(100, sessionAccuracy),
            errorWords: Array.from(errorMapRef.current.entries())
                .map(([w, count]) => ({ word: w, count }))
                .sort((a, b) => b.count - a.count),
        };

        setSessionHistory(prev => {
            const updated = [...prev, session];
            saveHistory(updated);
            return updated;
        });
    }, []);

    const clearHistory = useCallback(() => {
        setSessionHistory([]);
        if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, []);

    const reset = useCallback(() => {
        setWpm(0);
        setAccuracy(100);
        errorMapRef.current = new Map();
        setErrorWords([]);
    }, []);

    return {
        wpm,
        accuracy,
        errorWords,
        sessionHistory,
        trackWord,
        updateLiveStats,
        saveSession,
        clearHistory,
        reset,
    };
};
