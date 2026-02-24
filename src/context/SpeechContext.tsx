"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useSpeech } from '../hooks/useSpeech';
import { useGameTimer } from '../hooks/useGameTimer';
import { useWordMatcher, WordScore } from '../hooks/useWordMatcher';
import { useRelayMode } from '../hooks/useRelayMode';
import { useSessionStats, WordError, SessionResult } from '../hooks/useSessionStats';

// ─── Text Presets ────────────────────────────────────────────────────
export interface TextPreset {
    id: string;
    title: string;
    text: string;
    language: string;
    difficulty: 'easy' | 'medium' | 'hard';
}

export const TEXT_PRESETS: TextPreset[] = [
    {
        id: 'en-easy-1',
        title: 'The Cat',
        text: 'The cat sat on the mat. It was a big fat cat. The cat liked to nap all day.',
        language: 'en-US',
        difficulty: 'easy',
    },
    {
        id: 'en-easy-2',
        title: 'My Dog',
        text: 'I have a dog. My dog is brown. He likes to run and play. He is my best friend.',
        language: 'en-US',
        difficulty: 'easy',
    },
    {
        id: 'en-med-1',
        title: 'The Weather',
        text: 'Today the weather is sunny and warm. The birds are singing in the trees. Children are playing in the park. It is a beautiful day to go outside.',
        language: 'en-US',
        difficulty: 'medium',
    },
    {
        id: 'en-med-2',
        title: 'Going to School',
        text: 'Every morning I wake up early and get ready for school. I eat breakfast with my family. Then I walk to the bus stop and wait for the school bus. My favorite subject is science.',
        language: 'en-US',
        difficulty: 'medium',
    },
    {
        id: 'en-hard-1',
        title: 'Technology',
        text: 'Technology has transformed the way we communicate and interact with each other. Smartphones and social media platforms have connected people across the globe, making information accessible at our fingertips. However, this digital revolution also raises important questions about privacy and mental health.',
        language: 'en-US',
        difficulty: 'hard',
    },
    {
        id: 'id-easy-1',
        title: 'Kucing Saya',
        text: 'Saya punya kucing. Kucing saya berwarna putih. Dia suka tidur di sofa. Kucing saya sangat lucu.',
        language: 'id-ID',
        difficulty: 'easy',
    },
    {
        id: 'id-med-1',
        title: 'Ke Sekolah',
        text: 'Setiap pagi saya bangun pukul enam. Saya mandi dan memakai seragam sekolah. Ibu menyiapkan sarapan untuk saya. Saya berangkat ke sekolah bersama teman-teman.',
        language: 'id-ID',
        difficulty: 'medium',
    },
    {
        id: 'id-hard-1',
        title: 'Lingkungan Hidup',
        text: 'Menjaga kelestarian lingkungan hidup merupakan tanggung jawab bersama. Pencemaran udara dan air telah menjadi masalah serius yang mempengaruhi kesehatan masyarakat. Kita perlu mengurangi penggunaan plastik dan beralih ke energi terbarukan demi masa depan yang lebih baik.',
        language: 'id-ID',
        difficulty: 'hard',
    },
];

// ─── Context Type ────────────────────────────────────────────────────
interface SpeechContextType {
    targetText: string;
    setTargetText: (text: string) => void;
    currentWordIndex: number;
    isListening: boolean;
    transcript: string;
    startListening: () => void;
    stopListening: () => void;
    reset: () => void;
    language: string;
    setLanguage: (lang: string) => void;
    browserSupportsSpeechRecognition: boolean;
    isMicrophoneAvailable: boolean;
    progress: number;
    isCompleted: boolean;
    isError: boolean;
    speak: (text: string) => void;
    // Game Mode
    mode: 'practice' | 'speed-run' | 'relay';
    setMode: (mode: 'practice' | 'speed-run' | 'relay') => void;
    elapsedTime: number;
    penaltyCount: number;
    finalScore: number | null;
    // Relay Mode
    currentSegmentIndex: number;
    relaySegments: number[];
    isRelayPaused: boolean;
    segmentCount: number;
    nextSegment: () => void;
    // Presets
    loadPreset: (presetId: string) => void;
    // Stats
    wpm: number;
    accuracy: number;
    errorWords: WordError[];
    sessionHistory: SessionResult[];
    clearHistory: () => void;
    // Pronunciation Scoring
    wordScores: WordScore[];
    pronunciationScore: number;
}

const SpeechContext = createContext<SpeechContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────
export const SpeechProvider = ({ children }: { children: ReactNode }) => {
    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
        isMicrophoneAvailable,
        startListening: startHookListening,
        stopListening: stopHookListening,
    } = useSpeech();

    const [targetText, setTargetText] = useState(
        "Hello world this is a test of the speech highlighting app."
    );
    const [language, setLanguage] = useState("en-US");
    const [mode, setMode] = useState<'practice' | 'speed-run' | 'relay'>('practice');
    const [finalScore, setFinalScore] = useState<number | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    // ── Compose hooks ──
    const timer = useGameTimer();
    const relay = useRelayMode(targetText);
    const stats = useSessionStats();

    const segmentEndForMatcher = mode === 'relay' ? relay.currentSegmentEnd : undefined;
    const matcher = useWordMatcher(targetText, mode, segmentEndForMatcher);

    const targetWords = targetText.split(/\s+/).filter(w => w.length > 0);

    // ── Start/stop timer with listening ──
    useEffect(() => {
        if (mode === 'speed-run') {
            if (listening && !matcher.isCompleted) {
                timer.start();
            } else if (!listening) {
                timer.pause();
            }
        }
    }, [mode, listening, matcher.isCompleted]);

    // ── Relay: pause listening at segment boundary ──
    useEffect(() => {
        if (mode === 'relay' && !relay.isRelayPaused) {
            const hitBoundary = relay.checkSegmentBoundary(matcher.currentWordIndex);
            if (hitBoundary) {
                stopHookListening();
            }
        }
    }, [mode, matcher.currentWordIndex, relay.isRelayPaused]);

    // ── Process transcript ──
    useEffect(() => {
        if (transcript) {
            matcher.processTranscript(transcript);
        }
    }, [transcript]);

    // ── Update live stats ──
    useEffect(() => {
        if (listening && !matcher.isCompleted) {
            stats.updateLiveStats(matcher.currentWordIndex, targetWords.length, timer.elapsedTime);
        }
    }, [matcher.currentWordIndex, timer.elapsedTime, listening]);

    // ── Track error words ──
    useEffect(() => {
        if (matcher.isError && matcher.currentWordIndex < targetWords.length) {
            stats.trackWord(matcher.currentWordIndex, true, targetWords[matcher.currentWordIndex]);
        }
    }, [matcher.isError, matcher.currentWordIndex]);

    // ── Stop timer on completion + save session ──
    useEffect(() => {
        if (matcher.isCompleted) {
            if (mode === 'speed-run') {
                timer.pause();
                setFinalScore(timer.elapsedTime + matcher.penaltyCount * 2);
            }

            // Final stats update
            stats.updateLiveStats(matcher.currentWordIndex, targetWords.length, timer.elapsedTime);

            // Save session to history
            stats.saveSession({
                mode,
                targetText,
                totalWords: targetWords.length,
                matchedWords: matcher.currentWordIndex,
                elapsedTime: timer.elapsedTime,
                penaltyCount: matcher.penaltyCount,
            });
        }
    }, [matcher.isCompleted]);

    // ── Actions ──
    const startListening = useCallback(() => {
        startHookListening(language);
    }, [language, startHookListening]);

    const stopListening = stopHookListening;

    const reset = useCallback(() => {
        resetTranscript();
        matcher.reset();
        timer.reset();
        relay.reset();
        stats.reset();
        setFinalScore(null);
    }, [resetTranscript, matcher.reset, timer.reset, relay.reset, stats.reset]);

    const speak = useCallback((text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = language;
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        }
    }, [language]);

    const loadPreset = useCallback((presetId: string) => {
        const preset = TEXT_PRESETS.find(p => p.id === presetId);
        if (preset) {
            setTargetText(preset.text);
            setLanguage(preset.language);
            reset();
        }
    }, [reset]);

    // ── Context value ──
    const value: SpeechContextType = {
        targetText,
        setTargetText,
        currentWordIndex: matcher.currentWordIndex,
        isListening: mounted ? listening : false,
        transcript: mounted ? transcript : "",
        startListening,
        stopListening,
        reset,
        language,
        setLanguage,
        browserSupportsSpeechRecognition,
        isMicrophoneAvailable,
        progress: matcher.progress,
        isCompleted: matcher.isCompleted,
        isError: matcher.isError,
        speak,
        mode,
        setMode,
        elapsedTime: timer.elapsedTime,
        penaltyCount: matcher.penaltyCount,
        finalScore,
        currentSegmentIndex: relay.currentSegmentIndex,
        relaySegments: relay.relaySegments,
        isRelayPaused: relay.isRelayPaused,
        segmentCount: relay.segmentCount,
        nextSegment: relay.nextSegment,
        loadPreset,
        // Stats
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        errorWords: stats.errorWords,
        sessionHistory: stats.sessionHistory,
        clearHistory: stats.clearHistory,
        // Pronunciation
        wordScores: matcher.wordScores,
        pronunciationScore: matcher.pronunciationScore,
    };

    return (
        <SpeechContext.Provider value={value}>
            {children}
        </SpeechContext.Provider>
    );
};

export const useSpeechContext = () => {
    const context = useContext(SpeechContext);
    if (!context) {
        throw new Error("useSpeechContext must be used within a SpeechProvider");
    }
    return context;
};
