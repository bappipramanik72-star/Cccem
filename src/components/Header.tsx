import React, { useState } from "react";
import { Crown, Sword, Copy, Check, Users, Sparkles, MapPin, Mail, Bot, Flame, ShieldAlert, MessageSquare } from "lucide-react";

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  username: string;
  setUsername: (name: string) => void;
}

export default function Header({
  currentTab,
  setCurrentTab,
  userEmail,
  setUserEmail,
  username,
  setUsername,
}: HeaderProps) {
  const [copied, setCopied] = useState(false);

  const copyServerIP = () => {
    navigator.clipboard.writeText("play.empiresmp.shop:25589");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="border-b border-slate-900 bg-[#040813]/90 backdrop-blur-xl sticky top-0 z-50">
      {/* Luxury Golden Glow Top Ribbon */}
      <div className="bg-gradient-to-r from-amber-500/20 via-[#0a0f1d] to-indigo-500/20 py-2 px-4 text-center border-b border-slate-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center space-x-2">
            <Crown className="w-4 h-4 text-amber-400 anim-royal-pulse" />
            <span className="font-space tracking-[0.2em] font-bold text-amber-300 uppercase shrink-0">
              PREMIUM EMPIRE SMP PORTAL
            </span>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Active Copy-to-Clipboard Server IP widget */}
            <button
              onClick={copyServerIP}
              className="group flex items-center space-x-3 bg-slate-950/90 hover:bg-slate-900 px-3 py-1.5 rounded-full border border-amber-500/20 hover:border-amber-500/40 text-slate-305 transition-all font-mono text-[11px] cursor-pointer"
              id="copy-ip-header-btn"
            >
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>IP:</span>
              </span>
              <span className="text-amber-400 font-bold group-hover:scale-102 transition-transform select-all">play.empiresmp.shop:25589</span>
              {copied ? (
                <span className="flex items-center text-emerald-400 gap-1 font-bold">
                  <Check className="w-3.5 h-3.5" />
                  <span>COPIED!</span>
                </span>
              ) : (
                <Copy className="w-3 h-3 text-slate-500 group-hover:text-amber-400" />
              )}
            </button>

            {/* Official Discord Join button */}
            <a
              href="https://discord.gg/U85qPkYvFB"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center space-x-2 bg-indigo-650 hover:bg-indigo-600 px-3 py-1.5 rounded-full border border-indigo-500/40 hover:border-indigo-400/60 text-white transition-all font-space text-[11px] font-bold shadow-[0_0_15px_rgba(99,102,241,0.25)] hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] active:scale-98 cursor-pointer"
              id="discord-join-header-btn"
            >
              <MessageSquare className="w-3.5 h-3.5 text-indigo-200 group-hover:text-white" />
              <span>JOIN DISCORD</span>
            </a>
          </div>

          <div className="flex items-center space-x-3 font-mono text-[11px] text-slate-400">
            <span className="flex items-center space-x-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <strong>184 Players</strong>
            </span>
            <span>|</span>
            <span>Ping: <strong>14ms</strong></span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Logo and Server Branding */}
        <div className="flex items-center space-x-3.5 cursor-pointer" onClick={() => setCurrentTab("shop")}>
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500 rounded-xl blur-md opacity-25"></div>
            <div className="relative bg-gradient-to-br from-[#0c1322] to-[#060a12] border border-amber-500/40 p-2.5 rounded-xl glow-gold">
              <Crown className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline space-x-1.5">
              <h1 className="text-xl sm:text-2xl font-space font-extrabold tracking-wider premium-shimmer-text">
                EMPIRE SMP
              </h1>
              <span className="text-[9px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase">
                v1.21
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase tracking-wider mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>SERVER ENGINE: ONLINE & OPTIMIZED</span>
            </p>
          </div>
        </div>

        {/* User Configuration section with elegant profile badges */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3.5 bg-slate-900/40 backdrop-blur-md border border-slate-800/80 px-4 py-2 rounded-2xl">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-slate-950 font-space uppercase">
                {username.substring(0, 2)}
              </div>
              <div className="text-left text-xs">
                <p className="text-[9px] font-mono text-slate-500 leading-none uppercase">Minecraft Character</p>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value || "Player")}
                  className="bg-transparent text-amber-400 font-space font-bold outline-none w-28 text-xs border-b border-transparent focus:border-amber-400/50 mt-0.5 pb-0.5 transition-colors"
                  placeholder="Username"
                  id="user-username-input"
                />
              </div>
            </div>

            <span className="text-slate-800 h-6 w-[1px]"></span>

            <div className="text-left text-xs">
              <p className="text-[9px] font-mono text-slate-500 leading-none">REGISTRY EMAIL</p>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="bg-transparent text-slate-300 font-mono outline-none w-36 text-[11px] border-b border-transparent focus:border-amber-400/50 mt-0.5 pb-0.5 transition-colors"
                placeholder="email@example.com"
                id="user-email-input"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modern navigation triggers */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900 flex space-x-1 overflow-x-auto py-1 scrollbar-none">
        {[
          { id: "shop", label: "Empire ranks store", icon: Flame },
          { id: "coordination", label: "claims & coordinates planner", icon: MapPin },
          { id: "team", label: "administrative staff", icon: Users },
          { id: "tickets", label: "support tickets desk", icon: Mail },
          { id: "guide", label: "Guard bot AI tutor", icon: Bot },
        ].map((tab) => {
          const IconComponent = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 text-xs font-space uppercase tracking-wider whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                isActive
                  ? "text-amber-400 border-amber-400 bg-amber-400/5 font-bold"
                  : "text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-905/30"
              }`}
            >
              <IconComponent className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-amber-400" : "text-slate-500"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
