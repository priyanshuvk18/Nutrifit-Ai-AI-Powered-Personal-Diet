"use client";

import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import VoiceCapture from "@/components/VoiceCapture";
import toast from "react-hot-toast";
import MedicalSphere from "@/components/three/MedicalSphere";
import { API_URL } from "@/lib/api";

interface Message {
    id: number;
    text: string;
    sender: "user" | "bot";
}

export default function ChatbotPage() {
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, text: "Hello! I'm your NutriFit AI assistant. How can I help you today?", sender: "bot" }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = { id: Date.now(), text: input, sender: "user" };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("You must be logged in to use the chatbot");
                setIsTyping(false);
                return;
            }

            // Call the actual API
            const response = await fetch(`${API_URL}/chatbot`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: userMsg.text,
                    user_context: {}
                })
            });

            if (!response.ok) {
                throw new Error(`Error: ${response.status}`);
            }

            const data = await response.json();

            const botMsg: Message = {
                id: Date.now() + 1,
                text: data.response || "I didn't get a response.",
                sender: "bot"
            };
            setMessages(prev => [...prev, botMsg]);

        } catch (error) {
            console.error("Chatbot Error:", error);
            toast.error("Failed to get response from AI");
            const errorMsg: Message = {
                id: Date.now() + 1,
                text: "Sorry, I'm having trouble connecting to the server. Please try again later.",
                sender: "bot"
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleVoiceTranscript = (text: string) => {
        setInput(text);
        toast.success("Voice transcripted!");
    };

    return (
        <div className="min-h-screen pb-12 bg-bg-primary flex flex-col">
            <div className="flex-1 max-w-7xl w-full mx-auto px-4 mt-8 flex flex-col pb-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
                    {/* 3D Sidebar - Hidden on mobile, beautiful on desktop */}
                    <div className="hidden lg:flex lg:col-span-4 flex-col justify-center sticky top-24 h-[calc(100vh-160px)]">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white/5 rounded-3xl border border-white/10 p-8 flex flex-col items-center text-center overflow-hidden h-full shadow-2xl"
                        >
                            <div className="flex-1 w-full relative">
                                <MedicalSphere />
                            </div>
                            <div className="mt-6">
                                <h2 className="text-xl font-bold text-purple-400">NutriFit Intelligence</h2>
                                <p className="text-sm text-text-muted mt-2 leading-relaxed">I am processing your physiological data through our advanced 3D neural engine.</p>
                            </div>
                        </motion.div>
                    </div>

                    <div className="lg:col-span-8 flex flex-col h-full overflow-hidden">
                        <header className="mb-6 flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold font-poppins flex items-center gap-2">
                                    AI <span className="text-purple-400">Assistant</span> <Sparkles size={24} className="text-purple-400" />
                                </h1>
                                <p className="text-text-secondary text-sm">Your 24/7 health and nutrition expert.</p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-accent-teal bg-accent-teal/10 px-3 py-1.5 rounded-full border border-accent-teal/20">
                                <div className="w-2 h-2 rounded-full bg-accent-teal animate-pulse" />
                                AI Online
                            </div>
                        </header>

                        <Card className="flex-1 flex flex-col mb-4 overflow-hidden border-white/5 shadow-2xl">
                            <div
                                ref={scrollRef}
                                className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
                            >
                                <AnimatePresence>
                                    {messages.map((msg) => (
                                        <motion.div
                                            key={msg.id}
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`flex gap-3 max-w-[80%] ${msg.sender === "user" ? "flex-row-reverse" : ""}`}>
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-glow ${msg.sender === "bot" ? "bg-purple-600 text-white" : "bg-accent-teal text-white"
                                                    }`}>
                                                    {msg.sender === "bot" ? <Bot size={18} /> : <User size={18} />}
                                                </div>
                                                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.sender === "bot"
                                                    ? "bg-white/5 border border-white/10 rounded-tl-none"
                                                    : "bg-accent-teal text-white rounded-tr-none shadow-lg shadow-accent-teal/20"
                                                    }`}>
                                                    {msg.text}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                {isTyping && (
                                    <div className="flex justify-start">
                                        <div className="flex gap-3 max-w-[80%]">
                                            <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
                                                <Loader2 size={18} className="animate-spin" />
                                            </div>
                                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none italic text-text-tertiary text-xs">
                                                AI is thinking...
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-bg-tertiary/50 border-t border-white/10">
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            id="chatbot-input"
                                            name="chatbot-input"
                                            className="pr-12"
                                            placeholder="Ask about your diet, heart health, or workouts..."
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                        />
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                            <VoiceCapture onTranscript={handleVoiceTranscript} />
                                        </div>
                                    </div>
                                    <Button size="md" onClick={handleSend} className="w-11 h-11 shadow-glow-teal p-0 flex items-center justify-center">
                                        <Send size={18} />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
