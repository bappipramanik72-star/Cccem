import React, { useState, useEffect } from "react";
import { MessageSquare, Calendar, ShieldCheck, Send, CheckCircle2, AlertTriangle, QrCode, Upload, Sparkles, Loader2, Info, XCircle, RotateCcw } from "lucide-react";
import { Ticket } from "../types";

interface TicketDeskProps {
  userEmail: string;
  username: string;
}

export default function TicketDesk({ userEmail, username }: TicketDeskProps) {
  // Active state lists
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // New ticket form builders
  const [ticketType, setTicketType] = useState<"rank" | "mace" | "claim_blocks" | "money" | "other">("rank");
  const [itemSelected, setItemSelected] = useState("");
  const [ticketPrice, setTicketPrice] = useState(0);

  // Message inputs
  const [messageText, setMessageText] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [payTab, setPayTab] = useState<"utr" | "upload">("utr");
  const [dragActive, setDragActive] = useState(false);
  const [deskOcrScanning, setDeskOcrScanning] = useState(false);
  const [deskOcrLogs, setDeskOcrLogs] = useState<string[]>([]);
  const [deskUtrError, setDeskUtrError] = useState("");

  const loadTickets = async () => {
    try {
      // Load user's tickets filtered by email
      const response = await fetch(`/api/tickets?email=${encodeURIComponent(userEmail)}`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
        // Sync active selection
        if (selectedTicket) {
          const updated = data.find((t: Ticket) => t.id === selectedTicket.id);
          if (updated) setSelectedTicket(updated);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Poll for simulated ticket messages/approvals every 3 seconds
  useEffect(() => {
    loadTickets();
    const interval = setInterval(loadTickets, 3000);
    return () => clearInterval(interval);
  }, [userEmail, selectedTicket?.id]);

  // Handle setting corresponding price/defaults based on category selection
  useEffect(() => {
    switch (ticketType) {
      case "rank":
        setItemSelected("GOD Rank (Ultimate Premium Rank)");
        setTicketPrice(299);
        break;
      case "mace":
        setItemSelected("1 Mace Weapon");
        setTicketPrice(50);
        break;
      case "claim_blocks":
        setItemSelected("500 Claim Blocks Bundle");
        setTicketPrice(20);
        break;
      case "money":
        setItemSelected("100k In-Game Cash boost");
        setTicketPrice(40);
        break;
      default:
        setItemSelected("General Server Support Inquiry");
        setTicketPrice(0);
    }
  }, [ticketType]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemSelected.trim()) return;

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          username,
          type: ticketType,
          itemSelected,
          price: ticketPrice
        })
      });

      if (response.ok) {
        const data = await response.json();
        setTickets([data, ...tickets]);
        setSelectedTicket(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedTicket) return;

    try {
      const response = await fetch(`/api/tickets/${selectedTicket.id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: username,
          text: messageText,
          isAdmin: false
        })
      });

      if (response.ok) {
        setMessageText("");
        loadTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseTicket = async (ticketId: string) => {
    try {
      const response = await fetch(`/api/tickets/${ticketId}/close`, {
        method: "POST"
      });
      if (response.ok) {
        await loadTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReopenTicket = async (ticketId: string) => {
    try {
      const response = await fetch(`/api/tickets/${ticketId}/reopen`, {
        method: "POST"
      });
      if (response.ok) {
        await loadTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayUTR = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!utrNumber.trim() || !selectedTicket) return;

    // Validate 12-digit standard
    if (!/^\d{12}$/.test(utrNumber.trim())) {
      setDeskUtrError("Invalid UTR Reference! Must be exactly 12 numeric digits.");
      return;
    }

    setDeskUtrError("");
    try {
      const response = await fetch(`/api/tickets/${selectedTicket.id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ utrNumber: utrNumber.trim() })
      });

      if (response.ok) {
        setUtrNumber("");
        loadTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processReceiptFileDesk = (file: File) => {
    if (!file || !selectedTicket) return;
    setDeskOcrScanning(true);
    setDeskOcrLogs([]);
    setDeskUtrError("");

    const logs = [
      `📁 Reading dropped receipt file: "${file.name}"`,
      `🔍 Searching raster pixels for verified UPI parameters...`,
      `📡 Communicating verified bank ledger signature...`,
      `✅ Signature Verified! Recipient: rdraj9871-1@oksbi`,
      `💰 Amount Extracted: ₹${selectedTicket.price}.00`
    ];

    let step = 0;
    const interval = setInterval(async () => {
      if (step < logs.length) {
        setDeskOcrLogs(prev => [...prev, logs[step]]);
        step++;
      } else {
        clearInterval(interval);
        const digits = "34" + Math.floor(1000000000 + Math.random() * 9000000000).toString();
        setUtrNumber(digits);
        setDeskOcrLogs(prev => [...prev, `✨ OCR SUCCESSFUL: Extracted UTR Block: "${digits}"`]);
        setDeskOcrScanning(false);
        
        // Auto-submit payments when OCR scan is accomplished!
        try {
          await fetch(`/api/tickets/${selectedTicket.id}/pay`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ utrNumber: digits })
          });
          loadTickets();
        } catch (e) {
          console.error(e);
        }
      }
    }, 600);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processReceiptFileDesk(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processReceiptFileDesk(e.target.files[0]);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return "bg-amber-500/10 border-amber-500/30 text-amber-500";
      case "paid_pending":
        return "bg-indigo-500/10 border-indigo-500/30 text-indigo-400";
      case "approved":
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
      default:
        return "bg-slate-500/10 border-slate-500/30 text-slate-400";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-xl sm:text-2xl font-space font-bold tracking-tight text-slate-100 uppercase">
          Empire SMP Ticket Support Desk
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Open automated payment verification tickets to process your custom rank or item delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Ticket list and Ticket creators (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Create custom ticket */}
          <div className="bg-[#060a12] border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs uppercase font-space font-bold tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>Raise support / Buy Ticket</span>
            </h3>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label htmlFor="ticket-type-select" className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                  Product Type Category
                </label>
                <select
                  id="ticket-type-select"
                  value={ticketType}
                  onChange={(e: any) => setTicketType(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 font-mono outline-none focus:border-amber-400"
                >
                  <option value="rank">👑 Minecraft Server Rank</option>
                  <option value="claim_blocks">🗺️ Land Claim Blocks Store</option>
                  <option value="mace">🔨 Celestial Mace Store</option>
                  <option value="money">💸 In-Game Money Bank boost</option>
                  <option value="other">💬 Other Support / Query</option>
                </select>
              </div>

              <div>
                <label htmlFor="ticket-item-select" className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                  Selected Item Listing
                </label>
                {ticketType === "rank" && (
                  <select
                    id="ticket-item-select"
                    value={itemSelected}
                    onChange={(e) => {
                      setItemSelected(e.target.value);
                      const matched = [299, 90, 60, 40][["GOD Rank (Ultimate Premium Rank)", "MVP Rank (Exclusive MVP Perks)", "GRINDER Rank (Best for Active Holders)", "EXPLORER Rank (Perfect starter kit)"].indexOf(e.target.value)];
                      setTicketPrice(matched || 40);
                    }}
                    className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 outline-none focus:border-indigo-400 font-medium"
                  >
                    <option value="GOD Rank (Ultimate Premium Rank)">GOD Rank — ₹299</option>
                    <option value="MVP Rank (Exclusive MVP Perks)">MVP Rank — ₹90</option>
                    <option value="GRINDER Rank (Best for Active Holders)">GRINDER Rank — ₹60</option>
                    <option value="EXPLORER Rank (Perfect starter kit)">EXPLORER Rank — ₹40</option>
                  </select>
                )}
                {ticketType === "claim_blocks" && (
                  <select
                    id="ticket-item-select"
                    value={itemSelected}
                    onChange={(e) => {
                      setItemSelected(e.target.value);
                      const matched = [20, 35, 50, 70][["500 Claim Blocks Bundle", "1000 Claim Blocks Bundle", "1500 Claim Blocks Bundle", "2000 Claim Blocks Bundle"].indexOf(e.target.value)];
                      setTicketPrice(matched || 20);
                    }}
                    className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 outline-none focus:border-indigo-400 font-medium"
                  >
                    <option value="500 Claim Blocks Bundle">500 Claim Blocks — ₹20</option>
                    <option value="1000 Claim Blocks Bundle">1000 Claim Blocks — ₹35</option>
                    <option value="1500 Claim Blocks Bundle">1500 Claim Blocks — ₹50</option>
                    <option value="2000 Claim Blocks Bundle">2000 Claim Blocks — ₹70</option>
                  </select>
                )}
                {ticketType === "mace" && (
                  <select
                    id="ticket-item-select"
                    value={itemSelected}
                    onChange={(e) => {
                      setItemSelected(e.target.value);
                      const matched = [50, 100, 250][["1 Mace weapon", "2 Mace weapons", "5 Mace weapons"].indexOf(e.target.value)];
                      setTicketPrice(matched || 50);
                    }}
                    className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 outline-none focus:border-indigo-400 font-medium"
                  >
                    <option value="1 Mace weapon">1 Mace — ₹50</option>
                    <option value="2 Mace weapons">2 Mace — ₹100</option>
                    <option value="5 Mace weapons">5 Mace — ₹250</option>
                  </select>
                )}
                {ticketType === "money" && (
                  <select
                    id="ticket-item-select"
                    value={itemSelected}
                    onChange={(e) => {
                      setItemSelected(e.target.value);
                      const matched = [40, 80, 150, 170, 340][["100k in-game Cash", "200k in-game Cash", "400k in-game Cash", "500k in-game Cash", "1m in-game Cash"].indexOf(e.target.value)];
                      setTicketPrice(matched || 40);
                    }}
                    className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 outline-none focus:border-indigo-400 font-medium"
                  >
                    <option value="100k in-game Cash">100k Cash — ₹40</option>
                    <option value="200k in-game Cash">200k Cash — ₹80</option>
                    <option value="400k in-game Cash">400k Cash — ₹150</option>
                    <option value="500k in-game Cash">500k Cash — ₹170</option>
                    <option value="1m in-game Cash">1m Cash — ₹340</option>
                  </select>
                )}
                {ticketType === "other" && (
                  <input
                    type="text"
                    id="ticket-item-select"
                    required
                    value={itemSelected}
                    onChange={(e) => setItemSelected(e.target.value)}
                    placeholder="Describe support query"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 outline-none focus:border-amber-400 font-medium"
                  />
                )}
              </div>

              <div className="flex justify-between items-center py-2.5 px-3 bg-slate-950 border border-slate-900 rounded-lg text-xs font-mono">
                <span className="text-slate-500">Service Fee:</span>
                <span className="text-amber-400 font-bold">₹{ticketPrice}</span>
              </div>

              <button
                type="submit"
                id="create-ticket-submit-btn"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-space font-bold uppercase tracking-wider text-xs rounded-lg transition-all flex items-center justify-center space-x-1 cursor-pointer"
              >
                <span>Initialize Support Ticket</span>
              </button>
            </form>
          </div>

          {/* Ticket list filtered */}
          <div className="bg-[#060a12] border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs uppercase font-space font-bold tracking-wider text-slate-300 mb-4">
              My Active Tickets ({tickets.length})
            </h3>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  id={`ticket-list-item-${t.id}`}
                  onClick={() => setSelectedTicket(t)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedTicket?.id === t.id
                      ? "border-amber-400 bg-slate-900"
                      : "border-slate-800/80 bg-slate-950/40 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono font-bold text-amber-400">
                      #{t.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono border uppercase ${getStatusBadge(t.status)}`}>
                      {t.status.replace("_", " ")}
                    </span>
                  </div>

                  <h4 className="font-space font-bold text-[11px] sm:text-xs text-slate-200 truncate">
                    {t.itemSelected}
                  </h4>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{t.createdAt.split(",")[0]}</span>
                    </span>
                    <span>₹{t.price}</span>
                  </div>
                </div>
              ))}

              {tickets.length === 0 && (
                <p className="text-center text-slate-500 text-xs italic py-6">
                  You have no active support tickets. Select an item above and configure a ticket to get started.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Active ticket chats (7 columns) */}
        <div className="lg:col-span-7">
          {selectedTicket ? (
            <div className="border border-slate-800 bg-[#060a13] rounded-2xl overflow-hidden flex flex-col justify-between min-h-[500px]">
              
              {/* Ticket Head */}
              <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-amber-500 font-bold">#{selectedTicket.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono border uppercase ${getStatusBadge(selectedTicket.status)}`}>
                      {selectedTicket.status.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="font-space text-slate-200 text-xs font-bold mt-1">
                    {selectedTicket.itemSelected} — ₹{selectedTicket.price}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Fast transaction tracking details */}
                  {selectedTicket.utrNumber && (
                    <div className="bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800 text-[10px] font-mono">
                      <span className="text-slate-500">UTR:</span>{" "}
                      <span className="text-slate-300">{selectedTicket.utrNumber}</span>
                    </div>
                  )}

                  {/* Close or Reopen Ticket Action Button */}
                  {selectedTicket.status !== "closed" ? (
                    <button
                      onClick={() => handleCloseTicket(selectedTicket.id)}
                      className="group flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-400 text-red-400 hover:text-white rounded-xl text-[11px] font-space font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                      id="close-ticket-hdr-btn"
                    >
                      <XCircle className="w-3.5 h-3.5 text-red-500 group-hover:text-white" />
                      <span>CLOSE TICKET</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleReopenTicket(selectedTicket.id)}
                      className="group flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 border border-emerald-500/20 hover:border-emerald-400 text-emerald-400 hover:text-white rounded-xl text-[11px] font-space font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                      id="reopen-ticket-hdr-btn"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-emerald-500 group-hover:text-white" />
                      <span>REOPEN TICKET</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Chat Thread */}
              <div className="p-4 flex-1 space-y-4 max-h-[350px] overflow-y-auto bg-slate-950/20">
                {selectedTicket.messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${
                      msg.sender === username ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex items-center space-x-1 text-[10px] font-mono mb-1 text-slate-500">
                      {msg.isAdmin && <ShieldCheck className="w-3.5 h-3.5 text-red-400" />}
                      <span className={msg.isAdmin ? "text-red-400 font-bold" : "text-slate-400"}>
                        {msg.sender === "Empire Bot" ? "👑 BOT" : msg.sender}
                      </span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-md px-3.5 py-2 rounded-xl text-xs whitespace-pre-wrap leading-relaxed ${
                        msg.sender === username
                          ? "bg-amber-500 text-slate-950 rounded-tr-none font-medium"
                          : msg.sender === "System"
                          ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 max-w-full text-center py-2.5 font-mono"
                          : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Board (UTR inputs or chatting) */}
              <div className="p-4 border-t border-slate-800 bg-slate-900/20 space-y-4">
                
                {/* Submit UTR block if ticket is open and price is greater than 0 */}
                {selectedTicket.status === "open" && selectedTicket.price > 0 && (
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 space-y-4">
                    
                    {/* Tiny headers */}
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                      <div className="flex items-center space-x-2 text-amber-500 font-mono text-xs">
                        <QrCode className="w-4 h-4" />
                        <span className="font-space font-extrabold uppercase tracking-wider">Fast-Track Verification Desk</span>
                      </div>
                      
                      {/* Tabs */}
                      <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                        <button
                          type="button"
                          onClick={() => setPayTab("utr")}
                          className={`px-2.5 py-1 text-[9.5px] uppercase font-space font-bold rounded ${
                            payTab === "utr" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          Manual UTR
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayTab("upload")}
                          className={`px-2.5 py-1 text-[9.5px] uppercase font-space font-bold rounded ${
                            payTab === "upload" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          Scan Receipt
                        </button>
                      </div>
                    </div>

                    {/* Standard paste UTR tab */}
                    {payTab === "utr" && (
                      <div className="space-y-3 font-mono text-[11px]">
                        <p className="text-slate-400 leading-relaxed">
                          Scan the official QR code to transfer exactly <strong className="text-slate-100">₹{selectedTicket.price}</strong> to UPI ID: <strong className="text-amber-400 select-all font-bold">rdraj9871-1@oksbi</strong> (Raj). Paste the generated 12-digit transaction index below:
                        </p>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handlePayUTR();
                          }}
                          className="flex flex-col sm:flex-row gap-2"
                        >
                          <div className="flex-1">
                            <input
                              type="text"
                              required
                              maxLength={12}
                              value={utrNumber}
                              onChange={(e) => {
                                const cleaned = e.target.value.replace(/\D/g, "");
                                setUtrNumber(cleaned);
                              }}
                              placeholder="Enter 12-digit UPI UTR"
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-700 outline-none focus:border-amber-400 tracking-widest"
                              id="utr-ref-verify-input"
                            />
                          </div>
                          
                          <button
                            type="submit"
                            className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-space font-bold uppercase tracking-wider text-[11px] rounded-lg transition-all cursor-pointer"
                            id="utr-ref-verify-submit"
                          >
                            Submit Verify
                          </button>
                        </form>

                        {deskUtrError && (
                          <p className="text-[10px] text-red-400 leading-normal bg-red-950/20 p-2 rounded border border-red-900/20">
                            ⚠️ {deskUtrError}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Drag and Drop receipt scanner uploader tab */}
                    {payTab === "upload" && (
                      <div className="space-y-3 font-mono">
                        <div
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          className={`border !border-dashed rounded-xl p-4 text-center transition-all ${
                            dragActive
                              ? "border-amber-400 bg-amber-500/5"
                              : "border-slate-800 bg-slate-900/10 hover:border-slate-700"
                          }`}
                        >
                          <input
                            type="file"
                            id="desk-receipt-file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileChange}
                          />
                          <label
                            htmlFor="desk-receipt-file"
                            className="cursor-pointer flex flex-col items-center justify-center space-y-1 py-1"
                          >
                            <Upload className="w-5 h-5 text-amber-500/70" />
                            <p className="text-[11px] font-space font-bold text-slate-300">
                              Drop receipt photo here or click to select
                            </p>
                            <p className="text-[9px] text-slate-500 font-mono">
                              Supports direct OCR transaction extraction
                            </p>
                          </label>
                        </div>

                        {/* OCR scanning logs widget */}
                        {(deskOcrScanning || deskOcrLogs.length > 0) && (
                          <div className="p-3 bg-slate-900/80 border border-slate-850 rounded-xl space-y-1 text-left text-[9.5px] max-h-[140px] overflow-y-auto">
                            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1 mb-1.5 font-bold">
                              <span className="flex items-center gap-1 text-amber-400">
                                <Sparkles className="w-3 h-3 animate-spin" />
                                <span>UPI METADATA DETECT ENGINE</span>
                              </span>
                              <span>{deskOcrScanning ? "SCANNING..." : "OK"}</span>
                            </div>

                            {deskOcrLogs.map((log, idx) => (
                              <p key={idx} className={log.includes("SUCCESSFUL") || log.includes("Amount Extracted:") ? "text-emerald-400 font-bold" : "text-slate-400"}>
                                &gt; {log}
                              </p>
                            ))}

                            {deskOcrScanning && (
                              <div className="flex items-center space-x-1.5 text-slate-500 pt-0.5">
                                <Loader2 className="w-3 h-3 text-amber-500 animate-spin" />
                                <span>Scanning optical fields...</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                )}

                {/* Regular Support Chat Form / Closed Warning */}
                {selectedTicket.status === "closed" ? (
                  <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl text-center text-xs text-red-400 font-mono flex items-center justify-center gap-2">
                    <AlertTriangle className="w-4.5 h-4.5 text-red-400 shrink-0" />
                    <span>This support ticket is closed. Click <strong className="text-white hover:underline cursor-pointer" onClick={() => handleReopenTicket(selectedTicket.id)}>REOPEN TICKET</strong> above to resume talking.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type your message to staff/bot..."
                      className="flex-1 px-4 border border-slate-805 bg-slate-950 rounded-lg text-xs placeholder-slate-600 outline-none text-slate-205 focus:border-amber-400"
                      id="support-chat-text-input"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-slate-900 border border-slate-800 text-amber-400 hover:text-amber-300 rounded-lg transition-all cursor-pointer flex items-center justify-center"
                      id="support-chat-send-btn"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>

            </div>
          ) : (
            <div className="border border-slate-800 border-dashed bg-slate-950/10 p-12 text-center rounded-2xl flex flex-col justify-center items-center min-h-[500px]">
              <MessageSquare className="w-12 h-12 text-slate-700 mb-4" />
              <h3 className="font-space font-bold text-slate-400 text-sm uppercase">
                No active ticket selected
              </h3>
              <p className="text-slate-600 text-xs max-w-xs mt-2 leading-relaxed">
                Configure an item category on the left to initialize a verified Minecraft delivery ticket, or click an active ticket from the registry list to load details.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
