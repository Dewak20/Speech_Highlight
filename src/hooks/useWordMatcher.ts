"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import { levenshteinDistance } from '../utils/levenshtein';

// ─── Per-Word Score Types ─────────────────────────────────────────
export type WordMatchQuality = 'perfect' | 'good' | 'missed' | 'pending';

export interface WordScore {
    targetWord: string;          // Original word from target text
    cleanTarget: string;         // Cleaned version used for matching
    quality: WordMatchQuality;   // Match quality
    spokenAs: string | null;     // What the user actually said
    distance: number;            // Levenshtein distance (0 = perfect)
}

interface UseWordMatcherReturn {
    currentWordIndex: number;
    progress: number;
    isCompleted: boolean;
    isError: boolean;
    penaltyCount: number;
    wordScores: WordScore[];
    pronunciationScore: number;
    processTranscript: (transcript: string) => void;
    reset: () => void;
}

/**
 * Cleans text for matching: lowercase + strip punctuation.
 */
const cleanText = (text: string): string =>
    text.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?"'|\[\]\\]/g, "");

/**
 * Fuzzy match with quality scoring:
 * Returns { matched: boolean, quality: WordMatchQuality, distance: number }
 */
const matchWithScore = (spokenWord: string, targetWord: string): {
    matched: boolean;
    quality: WordMatchQuality;
    distance: number;
} => {
    if (spokenWord === targetWord) {
        return { matched: true, quality: 'perfect', distance: 0 };
    }

    const len = targetWord.length;
    const dist = levenshteinDistance(spokenWord, targetWord);

    // Very short words: exact only
    if (len <= 2) {
        return { matched: false, quality: 'missed', distance: dist };
    }

    // Short words: allow distance 1
    if (len <= 5) {
        if (dist <= 1) return { matched: true, quality: 'good', distance: dist };
        return { matched: false, quality: 'missed', distance: dist };
    }

    // Long words: distance 1 = good, distance 2 = also good (but slightly worse)
    if (dist <= 1) return { matched: true, quality: 'perfect', distance: dist };
    if (dist <= 2) return { matched: true, quality: 'good', distance: dist };
    return { matched: false, quality: 'missed', distance: dist };
};

/**
 * Hook that processes speech transcript against target text and tracks matching progress.
 * Now includes per-word pronunciation scoring for ELSA-like feedback.
 */
export const useWordMatcher = (
    targetText: string,
    mode: 'practice' | 'speed-run' | 'relay',
    segmentEndIndex?: number
): UseWordMatcherReturn => {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isError, setIsError] = useState(false);
    const [penaltyCount, setPenaltyCount] = useState(0);
    const [wordScores, setWordScores] = useState<WordScore[]>([]);
    const [pronunciationScore, setPronunciationScore] = useState(0);

    // Track whether penalty was already applied for current error streak
    const errorAppliedRef = useRef(false);

    const targetWords = useRef<string[]>([]);
    const originalWords = useRef<string[]>([]);

    // Per-word scoring accumulator
    const scoresRef = useRef<WordScore[]>([]);

    // Recompute target words when text changes
    useEffect(() => {
        const rawWords = targetText.split(/\s+/).filter(w => w.length > 0);
        originalWords.current = rawWords;
        targetWords.current = rawWords.map(w => cleanText(w)).filter(w => w.length > 0);

        // Initialize scores
        scoresRef.current = rawWords.map((word, i) => ({
            targetWord: word,
            cleanTarget: cleanText(word),
            quality: 'pending' as WordMatchQuality,
            spokenAs: null,
            distance: -1,
        }));
        setWordScores([...scoresRef.current]);
    }, [targetText]);

    const processTranscript = useCallback((transcript: string) => {
        const words = targetWords.current;
        if (words.length === 0) return;

        const transcriptWords = cleanText(transcript).split(/\s+/).filter(w => w.length > 0);

        let tIndex = 0;
        let wIndex = 0;
        let lastMatchTIndex = -1;

        // Reset scores for re-evaluation
        const newScores = [...scoresRef.current];

        while (tIndex < transcriptWords.length && wIndex < words.length) {
            const tWord = transcriptWords[tIndex];
            const targetWord = words[wIndex];

            const result = matchWithScore(tWord, targetWord);

            if (result.matched) {
                // Record the score for this word
                newScores[wIndex] = {
                    ...newScores[wIndex],
                    quality: result.quality,
                    spokenAs: tWord,
                    distance: result.distance,
                };
                wIndex++;
                lastMatchTIndex = tIndex;
            }

            tIndex++;
        }

        // Mark words that were attempted but not matched (trailing unmatched transcript words)
        // Only mark currently active word as missed if there are unmatched trailing words
        if (transcriptWords.length > 0 && lastMatchTIndex < transcriptWords.length - 1 && wIndex < words.length) {
            // The user said something but it didn't match — record what they said
            const lastSpoken = transcriptWords[transcriptWords.length - 1];
            if (newScores[wIndex].quality === 'pending') {
                newScores[wIndex] = {
                    ...newScores[wIndex],
                    spokenAs: lastSpoken,
                    distance: levenshteinDistance(lastSpoken, words[wIndex]),
                };
            }
        }

        scoresRef.current = newScores;

        // Cap at segment end in relay mode
        if (mode === 'relay' && segmentEndIndex !== undefined && wIndex >= segmentEndIndex) {
            wIndex = segmentEndIndex;
        }

        // Only move forward to avoid jitter from interim results
        setCurrentWordIndex(prev => {
            const newIndex = Math.max(prev, wIndex);

            // Update progress
            const newProgress = words.length > 0
                ? Math.min(100, Math.round((newIndex / words.length) * 100))
                : 0;
            setProgress(newProgress);

            // Check completion
            if (newIndex >= words.length && words.length > 0) {
                setIsCompleted(true);

                // Mark any remaining 'pending' words as 'missed'
                const finalScores = scoresRef.current.map(s => ({
                    ...s,
                    quality: s.quality === 'pending' ? 'missed' as WordMatchQuality : s.quality,
                }));
                scoresRef.current = finalScores;
                setWordScores(finalScores);

                // Calculate pronunciation score
                const perfectCount = finalScores.filter(s => s.quality === 'perfect').length;
                const goodCount = finalScores.filter(s => s.quality === 'good').length;
                // Perfect = 100%, Good = 70%, Missed = 0%
                const totalScore = words.length > 0
                    ? Math.round(((perfectCount * 100 + goodCount * 70) / (words.length * 100)) * 100)
                    : 0;
                setPronunciationScore(totalScore);
            } else {
                setWordScores([...scoresRef.current]);

                // Live pronunciation score
                const scored = scoresRef.current.filter(s => s.quality !== 'pending');
                if (scored.length > 0) {
                    const pCount = scored.filter(s => s.quality === 'perfect').length;
                    const gCount = scored.filter(s => s.quality === 'good').length;
                    const liveScore = Math.round(((pCount * 100 + gCount * 70) / (scored.length * 100)) * 100);
                    setPronunciationScore(liveScore);
                }
            }

            return newIndex;
        });

        // Check error state
        const hasTrailingUnmatched = transcriptWords.length > 0 && lastMatchTIndex < transcriptWords.length - 1;
        if (hasTrailingUnmatched && wIndex < words.length) {
            if (!errorAppliedRef.current) {
                setIsError(true);
                if (mode === 'speed-run') {
                    setPenaltyCount(prev => prev + 1);
                }
                errorAppliedRef.current = true;
            }
        } else {
            setIsError(false);
            errorAppliedRef.current = false;
        }
    }, [mode, segmentEndIndex]);

    const reset = useCallback(() => {
        setCurrentWordIndex(0);
        setProgress(0);
        setIsCompleted(false);
        setIsError(false);
        setPenaltyCount(0);
        setPronunciationScore(0);

        // Reset scores
        scoresRef.current = originalWords.current.map(word => ({
            targetWord: word,
            cleanTarget: cleanText(word),
            quality: 'pending' as WordMatchQuality,
            spokenAs: null,
            distance: -1,
        }));
        setWordScores([...scoresRef.current]);
        errorAppliedRef.current = false;
    }, []);

    return {
        currentWordIndex,
        progress,
        isCompleted,
        isError,
        penaltyCount,
        wordScores,
        pronunciationScore,
        processTranscript,
        reset,
    };
};
