
"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { runFaqAnalysis, runQuestionGeneration } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Bot, User, Loader2, Wand2, Sparkles, Send } from "lucide-react";

type AnalysisResult = { keyTopics: string; potentialQuestions: string };
type ChatMessage = { id: number; role: 'user' | 'assistant'; content: string };

export function FaqGeniusPage() {
    const { toast } = useToast();
    const [faqContent, setFaqContent] = useState("");
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
        { id: 0, role: 'assistant', content: "Hello! Please provide your FAQ content on the left, and I'll get ready to answer questions." }
    ]);
    const [currentQuestion, setCurrentQuestion] = useState("");

    const [isAnalyzing, startAnalyzing] = useTransition();
    const [isGenerating, startGenerating] = useTransition();

    const scrollViewportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollViewportRef.current) {
            scrollViewportRef.current.scrollTo({
                top: scrollViewportRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [chatMessages]);

    const handleAnalyze = () => {
        startAnalyzing(async () => {
            if (!faqContent) {
                toast({ variant: 'destructive', title: "Error", description: "FAQ content cannot be empty." });
                return;
            }
            const result = await runFaqAnalysis(faqContent);
            if (result.success && result.data) {
                setAnalysisResult(result.data);
                setChatMessages(prev => [...prev, { id: prev.length, role: 'assistant', content: "Great! I've analyzed the content. What would you like to ask?" }]);
                toast({ title: "Analysis Complete", description: "Key topics and questions have been extracted." });
            } else {
                toast({ variant: 'destructive', title: "Analysis Failed", description: result.error });
            }
        });
    };

    const handleQuestionSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const question = currentQuestion.trim();
        if (!question || isGenerating || !analysisResult) return;

        const newUserMessage: ChatMessage = { id: chatMessages.length, role: 'user', content: question };
        setChatMessages(prev => [...prev, newUserMessage]);
        setCurrentQuestion("");

        startGenerating(async () => {
            const result = await runQuestionGeneration(faqContent, question);
            if (result.success && result.data) {
                const newAssistantMessage: ChatMessage = { id: chatMessages.length + 1, role: 'assistant', content: result.data.answer };
                setChatMessages(prev => [...prev, newAssistantMessage]);
            } else {
                toast({ variant: 'destructive', title: "Response Generation Failed", description: result.error });
                setChatMessages(prev => prev.filter(msg => msg.id !== newUserMessage.id)); // remove user message on failure
            }
        });
    };

    const keyTopics = analysisResult?.keyTopics.split(',').map(t => t.trim()).filter(Boolean) || [];
    const potentialQuestions = analysisResult?.potentialQuestions.split(',').map(q => q.trim()).filter(Boolean) || [];

    return (
        <div className="container mx-auto p-4 md:p-8 min-h-screen">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight flex items-center justify-center gap-3">
                    <Sparkles className="w-10 h-10 text-primary" />
                    FAQ-Genius
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">Your intelligent FAQ answering assistant</p>
            </header>
            <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="flex flex-col gap-8">
                    <Card className="w-full shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Wand2 className="text-primary" />1. Provide FAQ Content</CardTitle>
                            <CardDescription>Paste your FAQ text below. The more context, the better the answers!</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                placeholder="Example: Q: What are your business hours? A: We are open from 9 AM to 5 PM, Monday to Friday."
                                className="min-h-[200px] text-base"
                                value={faqContent}
                                onChange={(e) => setFaqContent(e.target.value)}
                            />
                        </CardContent>
                        <CardFooter>
                            <Button onClick={handleAnalyze} disabled={isAnalyzing || !faqContent}>
                                {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                Analyze Content
                            </Button>
                        </CardFooter>
                    </Card>
                    {isAnalyzing && (
                        <Card className="w-full shadow-lg">
                            <CardHeader>
                                <CardTitle>Analyzing...</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                               <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                               <div className="h-4 bg-muted rounded w-1/2 animate-pulse"></div>
                            </CardContent>
                        </Card>
                    )}
                    {analysisResult && !isAnalyzing && (
                        <Card className="w-full shadow-lg animate-in fade-in-50 duration-500">
                            <CardHeader>
                                <CardTitle>Analysis Results</CardTitle>
                                <CardDescription>Here's what I found in your content.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-2">Key Topics</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {keyTopics.map((topic, i) => <Badge key={i} variant="secondary">{topic}</Badge>)}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-2">Potential Questions</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {potentialQuestions.map((q, i) => <Badge key={i} variant="outline">{q}</Badge>)}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <Card className="w-full shadow-lg h-[80vh] flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Bot className="text-primary" />2. Ask a Question</CardTitle>
                        <CardDescription>Chat with the AI to get answers based on your FAQ content.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow overflow-hidden">
                        <ScrollArea className="h-full pr-4">
                            <div className="space-y-6" ref={scrollViewportRef}>
                                {chatMessages.map((message) => (
                                    <div key={message.id} className={cn("flex items-start gap-3", message.role === 'user' ? "justify-end" : "justify-start")}>
                                        {message.role === 'assistant' && (
                                            <Avatar className="w-8 h-8 border-2 border-primary">
                                                <AvatarFallback><Bot className="w-5 h-5" /></AvatarFallback>
                                            </Avatar>
                                        )}
                                        <div className={cn(
                                            "rounded-xl px-4 py-3 max-w-[80%] text-sm md:text-base",
                                            message.role === 'user' ? "bg-primary/20 text-primary-foreground rounded-br-none" : "bg-muted rounded-bl-none"
                                        )}>
                                            <p>{message.content}</p>
                                        </div>
                                        {message.role === 'user' && (
                                            <Avatar className="w-8 h-8 border-2 border-muted">
                                                <AvatarFallback><User className="w-5 h-5" /></AvatarFallback>
                                            </Avatar>
                                        )}
                                    </div>
                                ))}
                                {isGenerating && (
                                     <div className="flex items-start gap-3 justify-start">
                                        <Avatar className="w-8 h-8 border-2 border-primary">
                                            <AvatarFallback><Bot className="w-5 h-5" /></AvatarFallback>
                                        </Avatar>
                                        <div className="rounded-xl px-4 py-3 max-w-[80%] bg-muted rounded-bl-none flex items-center space-x-2">
                                           <span className="w-2 h-2 bg-primary rounded-full animate-pulse delay-0"></span>
                                           <span className="w-2 h-2 bg-primary rounded-full animate-pulse delay-150"></span>
                                           <span className="w-2 h-2 bg-primary rounded-full animate-pulse delay-300"></span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                    <CardFooter className="pt-4 border-t">
                        <form onSubmit={handleQuestionSubmit} className="flex w-full items-center gap-2">
                            <Input
                                placeholder={analysisResult ? "Ask a question..." : "Analyze content first"}
                                value={currentQuestion}
                                onChange={(e) => setCurrentQuestion(e.target.value)}
                                disabled={!analysisResult || isGenerating}
                                className="flex-grow text-base"
                            />
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button type="submit" size="icon" disabled={!analysisResult || isGenerating || !currentQuestion}>
                                            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Send Message</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </form>
                    </CardFooter>
                </Card>
            </main>
        </div>
    );
}
