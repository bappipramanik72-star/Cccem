import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, Trash, Sparkles, HelpCircle, ChevronRight } from "lucide-react";
import { ChatMessage } from "../types";

export default function Chatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "⚔️ Welcome to the Empire SMP Command Center! I am the **Empire SMP AI Guard** chatbot guide. 👑 \n\nI have complete blueprints for all server ranks, claim coordinates, special items, and team operations. Ask me anything about:\n* **Ranks & Perks** (GOD, MVP, Grinder, Explorer)\n* **Shop Prices** (Claim blocks, Maces, IG Cash)\n* **Staff Directory & Specialties**\n* **Claims & Lands Mapping**\n\nHow can I supply your quest today?"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom on message updates
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (e?: React.FormEvent, textPreset?: string) => {
    if (e) e.preventDefault();
    const textToSend = textPreset || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    if (!textPreset) setInputText("");
    setLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg]
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "⚠️ System warning: The server chat processor timed out. Please retry in a moment." }
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Offline alert: Chat connection failed. Check your network or server status." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChatHistory = () => {
    if (confirm("Reset conversation history with Empire AI Guide?")) {
      setMessages([
        {
          role: "assistant",
          content: "⚔️ Chat thread reset. I am ready to assist you on your quest anew! Post a coordinate or shop inquiry below."
        }
      ]);
    }
  };

  const samplePrompts = [
    "Tell me about the GOD Rank 3x3 mining perk",
    "How much does 2000 Claim Blocks cost?",
    "Who is Randeep Royal & Jhulan?",
    "What is the UPI ID for QR checkout?"
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Bot Header Card */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 border border-slate-800 bg-[#060a12] rounded-2xl mb-6">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 glow-gold">
            <Bot className="w-6 h-6" />
          </div>
          <div className="text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <h3 className="font-space font-bold text-sm tracking-tight text-slate-100 uppercase">
                Empire AI Guard
              </h3>
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Powered by Google Gemini 3.5 Flash | Active SMP Context
            </p>
          </div>
        </div>

        <button
          onClick={clearChatHistory}
          className="text-xs px-3 py-1.5 border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer font-mono"
        >
          <Trash className="w-3.5 h-3.5" />
          <span>Reset History</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: Quick prompt triggers (4 columns) */}
        <div className="md:col-span-4 space-y-4">
          <div className="bg-[#050810] border border-slate-800 rounded-xl p-4">
            <h4 className="text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-3 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Suggested Inquiries</span>
            </h4>
            <div className="space-y-2">
              {samplePrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  id={`preset-prompt-${idx}`}
                  onClick={() => handleSendMessage(undefined, prompt)}
                  className="w-full text-left p-2.5 bg-slate-950 border border-slate-900 hover:border-slate-800 rounded-lg text-[11px] text-slate-300 hover:text-amber-400 transition-all flex items-start gap-1.5 group cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Multi-turn Chat container (8 columns) */}
        <div className="md:col-span-8">
          <div className="border border-slate-800 bg-[#060a13] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between min-h-[460px]">
            
            {/* Scrollable chat thread */}
            <div className="p-5 flex-1 space-y-4 max-h-[380px] overflow-y-auto bg-slate-950/20">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className={`flex items-start gap-3 max-w-[85%] ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}>
                    {/* Badge representing sender icon */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border select-none ${
                      msg.role === "user"
                        ? "bg-slate-900 border-slate-800 text-slate-400"
                        : "bg-amber-400/5 border-amber-400/20 text-amber-400 glow-gold"
                    }`}>
                      {msg.role === "user" ? "P" : <Bot className="w-4 h-4" />}
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] font-mono text-slate-500">
                        {msg.role === "user" ? "Adventurer" : "Empire AI Guard"}
                      </div>
                      <div
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                          msg.role === "user"
                            ? "bg-amber-500 text-slate-950 font-medium rounded-tr-none"
                            : "bg-slate-905 border border-slate-900 text-slate-200 rounded-tl-none font-normal"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-3 max-w-[80%]">
                    <div className="w-8 h-8 rounded-lg bg-amber-400/5 border border-amber-400/20 text-amber-400 flex items-center justify-center anim-pulse shrink-0">
                      <Bot className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500">Empire AI Guard</span>
                      <div className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl rounded-tl-none text-xs text-slate-500 flex items-center space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-100"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-200"></span>
                        <span className="font-mono text-[10px] text-slate-500 pl-1.5">Parsing blueprints...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Message Form */}
            <div className="p-4 border-t border-slate-900 bg-slate-950/40">
              <form onSubmit={handleSendMessage} className="flex gap-2.5">
                <input
                  type="text"
                  required
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask standard questions or trace claim rules..."
                  className="flex-1 px-4 py-2.5 border border-slate-850 bg-slate-95px text-slate-200 rounded-xl text-xs placeholder-slate-600 outline-none focus:border-amber-400"
                  id="chatbot-msg-input"
                />
                <button
                  type="submit"
                  disabled={loading || !inputText.trim()}
                  className="p-2.5 bg-slate-900 border border-slate-800 text-amber-400 hover:bg-slate-850 hover:text-amber-300 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                  id="chatbot-msg-submit"
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              </form>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
