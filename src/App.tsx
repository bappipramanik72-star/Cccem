import React, { useState } from "react";
import Header from "./components/Header";
import Shop from "./components/Shop";
import TeamCoordinator from "./components/TeamCoordinator";
import TeamDirectory from "./components/TeamDirectory";
import TicketDesk from "./components/TicketDesk";
import Chatbot from "./components/Chatbot";

export default function App() {
  const [currentTab, setCurrentTab] = useState("shop");
  const [userEmail, setUserEmail] = useState("youlookweirdfr@gmail.com");
  const [username, setUsername] = useState("Gamer_weirdfr");

  const handleCreateTicketFromShop = async (type: string, itemSelected: string, price: number) => {
    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          username,
          type,
          itemSelected,
          price
        })
      });

      if (response.ok) {
        setCurrentTab("tickets");
      }
    } catch (e) {
      console.error("Failed to automatically generate purchase ticket from click:", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#03060e] flex flex-col justify-between">
      {/* Visual background grid texture */}
      <div className="fixed inset-0 minecraft-grid pointer-events-none opacity-40 z-0"></div>

      <div className="relative z-10">
        <Header
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          userEmail={userEmail}
          setUserEmail={setUserEmail}
          username={username}
          setUsername={setUsername}
        />

        <main className="flex-1 pb-16">
          {currentTab === "shop" && (
            <Shop
              userEmail={userEmail}
              username={username}
              onCreateTicket={handleCreateTicketFromShop}
              setCurrentTab={setCurrentTab}
            />
          )}

          {currentTab === "coordination" && (
            <TeamCoordinator
              userEmail={userEmail}
              username={username}
            />
          )}

          {currentTab === "team" && (
            <TeamDirectory />
          )}

          {currentTab === "tickets" && (
            <TicketDesk
              userEmail={userEmail}
              username={username}
            />
          )}

          {currentTab === "guide" && (
            <Chatbot />
          )}
        </main>
      </div>

      {/* Styled Footer */}
      <footer className="relative z-15 border-t border-slate-900 bg-slate-950 py-6 text-center text-slate-500 text-xs font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Empire SMP Team. Built with Minecraft Portal guidelines.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 uppercase text-[10px] tracking-wider text-slate-400">
            <span>Server IP: <span className="text-amber-400 font-bold">play.empiresmp.shop:25589</span></span>
            <span className="text-slate-805">|</span>
            <span>Discord: <a href="https://discord.gg/U85qPkYvFB" target="_blank" rel="noopener noreferrer" className="text-indigo-400 font-bold hover:text-indigo-300 underline transition-colors cursor-pointer">discord.gg/U85qPkYvFB</a></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
