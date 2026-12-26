"use client";

import React, { useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "./ui/Button";
import toast from "react-hot-toast";

interface SpeechRecognitionResultEvent {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionInstance {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    onstart: (() => void) | null;
    onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
    start: () => void;
}

type SpeechRecognitionWindow = Window & {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
};

export default function VoiceCapture({ onTranscript }: { onTranscript: (text: string) => void }) {
    const [isListening, setIsListening] = useState(false);

    const startListening = () => {
        const speechWindow = window as SpeechRecognitionWindow;
        const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            toast.error("Voice recognition is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();

        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            toast.success("Listening...");
        };

        recognition.onresult = (event: SpeechRecognitionResultEvent) => {
            const transcript = event.results[0][0].transcript;
            onTranscript(transcript);
            setIsListening(false);
        };

        recognition.onerror = () => {
            setIsListening(false);
            toast.error("Voice recognition error. Please try again.");
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
    };

    return (
        <Button
            variant={isListening ? "primary" : "outline"}
            size="sm"
            onClick={startListening}
            aria-label={isListening ? "Stop listening" : "Start voice logging"}
            className={isListening ? "animate-pulse" : ""}
        >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            {isListening ? "Listening..." : "Voice Input"}
        </Button>
    );
}
