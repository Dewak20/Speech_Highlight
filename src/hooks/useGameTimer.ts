"use client";

import { useState, useRef, useCallback, useEffect } from 'react';

interface UseGameTimerReturn {
    elapsedTime: number;
    isRunning: boolean;
    start: () => void;
    pause: () => void;
    reset: () => void;
}

/**
 * A reliable game timer that accumulates time properly across pause/resume cycles.
 * Uses useRef for startTime to avoid stale closure issues.
 */
export const useGameTimer = (): UseGameTimerReturn => {
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isRunning, setIsRunning] = useState(false);

    // Use refs to avoid stale closures and dependency-loop bugs
    const startTimeRef = useRef<number | null>(null);
    const accumulatedRef = useRef(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const clearTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const start = useCallback(() => {
        if (intervalRef.current) return; // Already running

        startTimeRef.current = Date.now();
        setIsRunning(true);

        intervalRef.current = setInterval(() => {
            const now = Date.now();
            const elapsed = accumulatedRef.current + (now - (startTimeRef.current || now)) / 1000;
            setElapsedTime(elapsed);
        }, 100);
    }, []);

    const pause = useCallback(() => {
        if (startTimeRef.current) {
            accumulatedRef.current += (Date.now() - startTimeRef.current) / 1000;
        }
        startTimeRef.current = null;
        clearTimer();
        setIsRunning(false);
    }, [clearTimer]);

    const reset = useCallback(() => {
        clearTimer();
        startTimeRef.current = null;
        accumulatedRef.current = 0;
        setElapsedTime(0);
        setIsRunning(false);
    }, [clearTimer]);

    // Cleanup on unmount
    useEffect(() => {
        return () => clearTimer();
    }, [clearTimer]);

    return { elapsedTime, isRunning, start, pause, reset };
};
