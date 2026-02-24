"use client";

import { useState, useEffect, useCallback } from 'react';

interface UseRelayModeReturn {
    currentSegmentIndex: number;
    relaySegments: number[];
    isRelayPaused: boolean;
    segmentCount: number;
    currentSegmentEnd: number;
    nextSegment: () => void;
    reset: () => void;
    checkSegmentBoundary: (wordIndex: number) => boolean; // returns true if boundary hit
}

/**
 * Hook to manage relay mode state - splitting text into segments by sentence endings.
 */
export const useRelayMode = (targetText: string): UseRelayModeReturn => {
    const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
    const [relaySegments, setRelaySegments] = useState<number[]>([]);
    const [isRelayPaused, setIsRelayPaused] = useState(false);

    // Calculate segments when targetText changes
    useEffect(() => {
        if (!targetText) {
            setRelaySegments([]);
            return;
        }

        const words = targetText.split(/\s+/).filter(w => w.length > 0);
        const segments: number[] = [];

        words.forEach((word, index) => {
            // Split by sentence-ending punctuation
            if (/[.?!]$/.test(word)) {
                segments.push(index + 1);
            }
        });

        // Ensure the last word is always a segment boundary
        if (segments.length === 0 || segments[segments.length - 1] !== words.length) {
            segments.push(words.length);
        }

        setRelaySegments(segments);
        setCurrentSegmentIndex(0);
        setIsRelayPaused(false);
    }, [targetText]);

    const currentSegmentEnd = relaySegments[currentSegmentIndex] ?? 0;
    const segmentCount = relaySegments.length;

    const checkSegmentBoundary = useCallback((wordIndex: number): boolean => {
        if (isRelayPaused) return true; // Already paused

        if (wordIndex >= currentSegmentEnd && currentSegmentEnd > 0) {
            setIsRelayPaused(true);
            return true; // Boundary hit
        }
        return false;
    }, [currentSegmentEnd, isRelayPaused]);

    const nextSegment = useCallback(() => {
        setIsRelayPaused(false);
        setCurrentSegmentIndex(prev => prev + 1);
    }, []);

    const reset = useCallback(() => {
        setCurrentSegmentIndex(0);
        setIsRelayPaused(false);
    }, []);

    return {
        currentSegmentIndex,
        relaySegments,
        isRelayPaused,
        segmentCount,
        currentSegmentEnd,
        nextSegment,
        reset,
        checkSegmentBoundary,
    };
};
