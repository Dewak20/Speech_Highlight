"use client";

import { useState } from 'react';
import { SpeechProvider, useSpeechContext } from "../context/SpeechContext";
import { FocusDisplay } from "../components/FocusDisplay";
import { SpeechTracker } from "../components/SpeechTracker";
import { Controls } from "../components/Controls";
import { StatsPanel } from "../components/StatsPanel";
import { VictoryConfetti } from "../components/VictoryConfetti";
import { PronunciationReview } from "../components/PronunciationReview";
import { SkillProfile } from "../components/SkillProfile";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { BrowserCheck } from "../components/BrowserCheck";
import { User } from "lucide-react";

function AppContent() {
  const { browserSupportsSpeechRecognition } = useSpeechContext();
  const [showProfile, setShowProfile] = useState(false);

  return (
    <BrowserCheck isSupported={browserSupportsSpeechRecognition}>
      <main className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12 lg:py-20">

          <header className="mb-8 md:mb-12 text-center relative">
            {/* Profile Button */}
            <button
              onClick={() => setShowProfile(true)}
              className="absolute top-0 right-0 p-2.5 md:p-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-600 rounded-full transition-all hover:scale-105 active:scale-95 shadow-sm min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Your Profile"
              aria-label="View your skill profile"
            >
              <User className="w-5 h-5" />
            </button>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-gray-900 mb-3 md:mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              Speech Highlight
            </h1>
            <p className="text-sm md:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Interactive reading practice. Read the text aloud and watch the words light up as you speak.
            </p>
          </header>

          <FocusDisplay />

          <SpeechTracker />

          <StatsPanel />

          <Controls />
          <VictoryConfetti />
          <PronunciationReview />

          <footer className="mt-12 md:mt-20 text-center text-xs md:text-sm text-gray-400 border-t border-gray-100 pt-6 md:pt-8">
            <p>&copy; {new Date().getFullYear()} BahanAjar.com &bull; Built with Next.js & Web Speech API</p>
          </footer>

        </div>
      </main>

      {/* Skill Profile Modal */}
      {showProfile && <SkillProfile onClose={() => setShowProfile(false)} />}
    </BrowserCheck>
  );
}

export default function Home() {
  return (
    <ErrorBoundary>
      <SpeechProvider>
        <AppContent />
      </SpeechProvider>
    </ErrorBoundary>
  );
}
