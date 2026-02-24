"use client";

import { useEffect } from 'react';
import { useSpeechContext } from '../context/SpeechContext';
import confetti from 'canvas-confetti';

/**
 * VictoryConfetti — Now only handles confetti animation and TTS celebration.
 * The actual victory modal is replaced by PronunciationReview component.
 */
export const VictoryConfetti = () => {
    const { isCompleted, mode } = useSpeechContext();

    // Fire confetti
    useEffect(() => {
        if (isCompleted) {
            try {
                const duration = 3 * 1000;
                const animationEnd = Date.now() + duration;
                const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

                const randomInRange = (min: number, max: number) =>
                    Math.random() * (max - min) + min;

                const interval = setInterval(() => {
                    const timeLeft = animationEnd - Date.now();
                    if (timeLeft <= 0) return clearInterval(interval);

                    const particleCount = 50 * (timeLeft / duration);
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
                }, 250);

                return () => clearInterval(interval);
            } catch {
                // Silently ignore confetti errors
            }
        }
    }, [isCompleted]);

    // TTS congratulation
    useEffect(() => {
        if (isCompleted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
            const message = mode === 'speed-run'
                ? "Speed run complete!"
                : mode === 'relay'
                    ? "Relay complete! Great teamwork!"
                    : "Great job!";
            const utterance = new SpeechSynthesisUtterance(message);
            window.speechSynthesis.speak(utterance);
        }
    }, [isCompleted, mode]);

    // No modal rendered — PronunciationReview handles the result UI
    return null;
};
