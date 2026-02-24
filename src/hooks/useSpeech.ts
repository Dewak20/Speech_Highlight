import 'regenerator-runtime/runtime';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

export const useSpeech = () => {
    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
        isMicrophoneAvailable,
    } = useSpeechRecognition();

    const startListening = (language: string = 'en-US') => {
        SpeechRecognition.startListening({ continuous: true, language });
    };

    const stopListening = () => {
        SpeechRecognition.stopListening();
    };

    return {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
        isMicrophoneAvailable,
        startListening,
        stopListening,
    };
};
