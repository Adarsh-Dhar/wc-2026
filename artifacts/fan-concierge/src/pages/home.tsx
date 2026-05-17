import { useState, useRef, useEffect } from "react";
import { Trophy, Globe, Send, Loader2, Sparkles } from "lucide-react";
import { useSendMessage, useGetSuggestedQuestions } from "@workspace/api-client-react";
import { ChatMessage, ChatInput, ChatReply } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Markdown } from "@/lib/markdown";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const sendMessageMutation = useSendMessage();
  const { data: suggestedQuestionsData } = useGetSuggestedQuestions();
  
  // Show welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: "Welcome to the World Cup 2026 Fan Concierge! I can help you with match schedules, stadium directions, visa requirements, and more. How can I assist your journey today?\n\nBienvenido! Bienvenue! Willkommen! Benvenuto!"
        }
      ]);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sendMessageMutation.isPending]);

  const handleSend = (text: string = inputValue) => {
    if (!text.trim() || sendMessageMutation.isPending) return;

    const newUserMessage: ChatMessage = { role: "user", content: text.trim() };
    const updatedMessages = [...messages, newUserMessage];
    
    setMessages(updatedMessages);
    setInputValue("");

    sendMessageMutation.mutate({
      data: {
        message: text.trim(),
        history: messages.filter(m => m.role !== "assistant" || m.content !== "Welcome to the World Cup 2026 Fan Concierge! I can help you with match schedules, stadium directions, visa requirements, and more. How can I assist your journey today?\n\nBienvenido! Bienvenue! Willkommen! Benvenuto!"), // Exclude initial welcome from history to save tokens
        sessionId: sessionId
      }
    }, {
      onSuccess: (reply) => {
        setMessages(prev => [...prev, { role: "assistant", content: reply.reply }]);
        if (reply.sessionId && !sessionId) {
          setSessionId(reply.sessionId);
        }
        if (reply.detectedLanguage) {
          setDetectedLanguage(reply.detectedLanguage);
        }
      },
      onError: (err: unknown) => {
        const isQuota =
          (err instanceof Error && (err.message.includes("429") || err.message.toLowerCase().includes("quota"))) ||
          (typeof err === "object" && err !== null && "status" in err && (err as { status: number }).status === 429);
        const errorText = isQuota
          ? "The AI is currently over its rate limit due to high demand. Please wait 30–60 seconds and try again — your question has been kept."
          : "Something went wrong reaching the AI. Please try again in a moment.";
        setMessages(prev => [...prev, { role: "assistant", content: errorText }]);
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const showSuggestions = messages.length <= 3 && suggestedQuestionsData?.questions && suggestedQuestionsData.questions.length > 0;

  return (
    <div className="flex flex-col h-[100dvh] bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="flex-none bg-primary text-primary-foreground border-b border-primary/20 p-4 shadow-sm z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary-foreground/20 p-2 rounded-xl backdrop-blur-sm">
            <Trophy className="w-5 h-5 text-secondary" data-testid="icon-trophy" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">WC2026 Fan Concierge</h1>
            <p className="text-primary-foreground/80 text-xs font-medium uppercase tracking-wider">Your Local Guide</p>
          </div>
        </div>
        
        {detectedLanguage && (
          <Badge variant="secondary" className="bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground border-primary-foreground/20 px-3 py-1 flex items-center gap-1.5 transition-colors" data-testid="badge-language">
            <Globe className="w-3.5 h-3.5" />
            <span className="capitalize">{detectedLanguage}</span>
          </Badge>
        )}
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        data-testid="container-messages"
      >
        <div className="max-w-3xl mx-auto space-y-6 pb-4">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              data-testid={`message-${msg.role}-${idx}`}
            >
              <div 
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                  msg.role === "user" 
                    ? "bg-primary text-primary-foreground rounded-tr-sm" 
                    : "bg-card border border-card-border rounded-tl-sm"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Concierge</span>
                  </div>
                )}
                <div className={`text-[15px] ${msg.role === "user" ? "text-primary-foreground" : "text-card-foreground"}`}>
                  {msg.role === "user" ? msg.content : <Markdown content={msg.content} />}
                </div>
              </div>
            </div>
          ))}
          
          {sendMessageMutation.isPending && (
            <div className="flex justify-start" data-testid="message-loading">
              <div className="bg-card border border-card-border rounded-2xl rounded-tl-sm p-4 shadow-sm flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Finding the best answer...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="flex-none p-4 bg-background/80 backdrop-blur-md border-t z-10">
        <div className="max-w-3xl mx-auto">
          {showSuggestions && (
            <div className="mb-4" data-testid="container-suggestions">
              <div className="flex overflow-x-auto pb-2 gap-2 snap-x scrollbar-hide hide-scrollbar">
                {suggestedQuestionsData.questions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q.text)}
                    disabled={sendMessageMutation.isPending}
                    className="snap-start flex-none whitespace-nowrap bg-card border hover:bg-accent hover:border-primary/30 transition-all text-sm px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 group disabled:opacity-50"
                    data-testid={`btn-suggestion-${idx}`}
                  >
                    <span className="font-semibold text-primary/70 group-hover:text-primary transition-colors">{q.category}</span>
                    <span className="text-muted-foreground group-hover:text-foreground transition-colors">{q.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="relative flex items-end gap-2 bg-card p-2 rounded-2xl shadow-sm border focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all">
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about matches, stadiums, visas..."
              className="min-h-[44px] max-h-32 bg-transparent border-0 focus-visible:ring-0 resize-none py-3 px-3 shadow-none"
              disabled={sendMessageMutation.isPending}
              data-testid="input-chat"
            />
            <Button 
              size="icon"
              className="rounded-xl h-[44px] w-[44px] shrink-0 shadow-sm"
              onClick={() => handleSend()}
              disabled={!inputValue.trim() || sendMessageMutation.isPending}
              data-testid="btn-send"
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
              FIFA World Cup 2026™ Fan Assistant
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
