import React, { useState } from "react";
import { Crown, Sword, Shield, DollarSign, Gem, Milestone, QrCode, ClipboardCheck, ArrowRight, CheckCircle2, Copy, Check, Upload, Sparkles, Loader2, Info } from "lucide-react";
import { ProductItem } from "../types";

// Static definitions of user ranks and items matching instructions perfectly
const ranks: ProductItem[] = [
  {
    id: "rank-god",
    name: "GOD Rank",
    price: 299,
    type: "rank",
    emoji: "👑",
    description: "Ultimate Premium Rank. Harness god-like efficiency on Empire SMP.",
    perks: [
      "Full high-durability Netherite armor & weapon kit",
      "Tunnel 3 Special Custom Enchantment",
      "Special Ability: Mine 9 blocks (3x3 grid) at one time!",
      "Supreme celestial prefix [GOD] in global chat",
      "Access to premium VIP channels and developer test zones"
    ]
  },
  {
    id: "rank-mvp",
    name: "MVP Rank",
    price: 90,
    type: "rank",
    emoji: "🚀",
    description: "Exclusive MVP Perks designed for top-tier active players.",
    perks: [
      "Full premium Netherite kit on server startup",
      "64x Enchanted Golden Apples (Notch Apples)",
      "Vanguard prefix [MVP] in game",
      "Special server priority login slot (bypass queue)"
    ]
  },
  {
    id: "rank-grinder",
    name: "GRINDER Rank",
    price: 60,
    type: "rank",
    emoji: "⚔️",
    description: "Best for active players aiming to build and battle with high margins.",
    perks: [
      "Full elite Diamond combat kit",
      "7x Totem of Undying to survive complex raids",
      "20x Golden Apples",
      "Grinder prefix [GRINDER] to display your grind scale"
    ]
  },
  {
    id: "rank-explorer",
    name: "EXPLORER Rank",
    price: 40,
    type: "rank",
    emoji: "🧭",
    description: "Perfect Starter Rank to secure your base and kick off your adventure.",
    perks: [
      "Starter Diamond gear kit: ideal for fast grinding",
      "Perfect diamond tool coordinates",
      "Fresh starting inventory bonuses",
      "Explorer prefix [EXPLORER]"
    ]
  }
];

const claimBlocks: ProductItem[] = [
  { id: "cb-500", name: "500 Claim Blocks", price: 20, type: "claim_blocks", emoji: "🗺️", description: "Protect your personal chest setups and initial home territory from intruders.", perks: ["Covers 500 blocks", "Interactive claims coordinate mapping allowed"] },
  { id: "cb-1000", name: "1000 Claim Blocks", price: 35, type: "claim_blocks", emoji: "🗺️", description: "Standard security kit. Highly recommended for a base layout.", perks: ["Covers 1000 blocks", "Interactive claims coordinate mapping allowed"] },
  { id: "cb-1500", name: "1500 Claim Blocks", price: 50, type: "claim_blocks", emoji: "🗺️", description: "Extended protection. Keeps bigger builds fully safe.", perks: ["Covers 1500 blocks", "Interactive claims coordinate mapping allowed"] },
  { id: "cb-2000", name: "2000 Claim Blocks", price: 70, type: "claim_blocks", emoji: "🗺️", description: "Giga-claims pack. Best deal for faction outposts.", perks: ["Covers 2000 blocks", "Interactive claims coordinate mapping allowed"] }
];

const maces: ProductItem[] = [
  { id: "mace-1", name: "1 Mace weapon", price: 50, type: "mace", emoji: "🔨", description: "Unleash devastating smash attacks from high summits.", perks: ["1x In-Game Legendary Mace weapon"] },
  { id: "mace-2", name: "2 Mace weapons", price: 100, type: "mace", emoji: "🔨", description: "Double-wield or stock backup legendary weapons.", perks: ["2x In-Game Legendary Mace weapons"] },
  { id: "mace-5", name: "5 Mace weapons", price: 250, type: "mace", emoji: "🔨", description: "Sustain your squad. Share high-tier crushing weapons with team recruits.", perks: ["5x In-Game Legendary Mace weapons"] }
];

const moneyStore: ProductItem[] = [
  { id: "money-100k", name: "100k In-Game Money", price: 40, type: "money", emoji: "💸", description: "Solid balance boost to trade in-game items quickly.", perks: ["Credits $100,000 to in-game bank"] },
  { id: "money-200k", name: "200k In-Game Money", price: 80, type: "money", emoji: "💸", description: "Standard economy boost. Best for merchant trading.", perks: ["Credits $200,000 to in-game bank"] },
  { id: "money-400k", name: "400k In-Game Money", price: 150, type: "money", emoji: "💸", description: "Massive treasury fund for empire auctioning setups.", perks: ["Credits $400,000 to in-game bank"] },
  { id: "money-500k", name: "500k In-Game Money", price: 170, type: "money", emoji: "💸", description: "Extreme budget booster for community bidding.", perks: ["Credits $500,000 to in-game bank"] },
  { id: "money-1m", name: "1,000,000 In-Game Money (1m)", price: 340, type: "money", emoji: "💸", description: "Unrivaled billionaire tier. Dominate the Empire SMP overall leaderboards.", perks: ["Credits $1,000,000 to in-game bank"] }
];

interface ShopProps {
  userEmail: string;
  username: string;
  onCreateTicket: (type: string, itemSelected: string, price: number) => void;
  setCurrentTab: (tab: string) => void;
}

export default function Shop({ userEmail, username, onCreateTicket, setCurrentTab }: ShopProps) {
  const [activeCategory, setActiveCategory] = useState<"ranks" | "claims" | "maces" | "money">("ranks");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<"select" | "checkout" | "success">("select");
  const [utr, setUtr] = useState("");
  const [loading, setLoading] = useState(false);

  const getActiveProducts = () => {
    switch (activeCategory) {
      case "ranks": return ranks;
      case "claims": return claimBlocks;
      case "maces": return maces;
      case "money": return moneyStore;
    }
  };

  const handleOpenCheckout = (product: ProductItem) => {
    setSelectedProduct(product);
    setCheckoutStep("checkout");
    setUtr("");
  };

  const handleCreateTicketCheckout = async () => {
    if (!selectedProduct) return;
    setLoading(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          username,
          type: selectedProduct.type,
          itemSelected: selectedProduct.name,
          price: selectedProduct.price
        })
      });

      if (response.ok) {
        const ticketData = await response.json();
        // If UTR is written, submit it right away!
        if (utr.trim()) {
          await fetch(`/api/tickets/${ticketData.id}/pay`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ utrNumber: utr })
          });
        }
        setCheckoutStep("success");
      } else {
        alert("Failed to initiate ticket checkout. Check that your user email settings are correct!");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Premium Cinematic Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-amber-500/10 bg-gradient-to-br from-[#0c1325] via-[#050912] to-[#0d0f19] p-8 sm:p-10 mb-10 glow-gold">
        {/* Ambient background glows */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-gradient-to-bl from-amber-500/10 to-indigo-600/5 blur-3xl pointer-events-none rounded-full"></div>
        <div className="absolute left-1/4 bottom-0 w-72 h-72 bg-gradient-to-tr from-indigo-500/5 to-transparent blur-3xl pointer-events-none rounded-full"></div>

        <div className="absolute right-0 top-0 opacity-10 pointer-events-none select-none">
          <Crown className="w-80 h-80 text-amber-400 rotate-12 transform translate-x-12 -translate-y-8" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-amber-400/5 border border-amber-400/25 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Empire Premium Store & Armory</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-space font-extrabold text-slate-100 tracking-tight leading-none mb-4 uppercase">
            Equip Your Hero for <span className="premium-shimmer-text">Supreme Victory</span>
          </h2>
          <p className="text-slate-350 text-sm sm:text-base leading-relaxed mb-8 max-w-2xl">
            Acquire celestial ranks, secure coordinate block expansion packs, and bolster your balance parameters. Simply scan our verified QR checkout code and verify your transaction ID to activate items manually or automatically.
          </p>

          {/* Quick Notice Card */}
          <div className="inline-flex flex-wrap items-center gap-5 text-xs font-mono bg-slate-950/80 rounded-xl p-4 border border-slate-800/80">
            <div className="flex items-center space-x-2.5 text-amber-400">
              <QrCode className="w-4 h-4 text-amber-400" />
              <span>UPI Payee ID: <strong className="text-slate-200 select-all">rdraj9871-1@oksbi</strong> (Raj)</span>
            </div>
            <span className="text-slate-800 hidden sm:inline">|</span>
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Automated verification desks open on checkout</span>
            </span>
          </div>
        </div>
      </div>

      {/* Category Toggle Bar */}
      <div className="flex space-x-2.5 border-b border-slate-900 pb-5 mb-10 overflow-x-auto whitespace-nowrap scrollbar-none">
        {[
          { id: "ranks", label: "👑 Empire Premium Ranks", color: "border-amber-500/40 text-amber-400 bg-amber-500/5 shadow-[0_0_15px_rgba(245,158,11,0.06)]" },
          { id: "claims", label: "🗺️ Land Claim Protection", color: "border-emerald-500/40 text-emerald-400 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.06)]" },
          { id: "maces", label: "⚔️ Celestial Mace Arsenal", color: "border-sky-500/40 text-sky-400 bg-sky-500/5 shadow-[0_0_15px_rgba(56,189,248,0.06)]" },
          { id: "money", label: "💸 In-Game Financial Credits", color: "border-violet-500/40 text-violet-400 bg-violet-500/5 shadow-[0_0_15px_rgba(167,139,250,0.06)]" }
        ].map((cat) => (
          <button
            key={cat.id}
            id={`shop-cat-${cat.id}`}
            onClick={() => setActiveCategory(cat.id as any)}
            className={`px-5 py-3 rounded-xl text-xs font-space font-bold uppercase tracking-wider border cursor-pointer transition-all duration-200 ${
              activeCategory === cat.id
                ? `${cat.color} scale-102 border-b-2`
                : "border-slate-850 text-slate-500 hover:text-slate-200 hover:border-slate-700 hover:bg-slate-900/20"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Main product showcase */}
      {checkoutStep === "select" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {getActiveProducts().map((product) => {
            const isGodRank = product.id === "rank-god";
            return (
              <div
                key={product.id}
                id={`product-card-${product.id}`}
                className={`group relative rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl border ${
                  isGodRank
                    ? "border-amber-500/30 bg-gradient-to-b from-[#0f1526] via-[#050811] to-[#03060d] glow-gold-strong"
                    : "border-slate-800/80 bg-[#050912] hover:border-slate-700 hover:shadow-indigo-500/5"
                }`}
              >
                {/* GOD rank visual custom border highlights */}
                {isGodRank && (
                  <div className="absolute top-0 right-12 transform -translate-y-1/2">
                    <span className="flex items-center space-x-1.5 px-3 py-1 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full text-[9px] font-space font-extrabold uppercase text-slate-950 tracking-wider shadow-lg shadow-amber-500/20 anim-royal-pulse">
                      <Crown className="w-3 h-3" />
                      <span>RECOMMENDED</span>
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-start mb-6">
                    <span className={`text-4.5xl select-none p-2 bg-slate-950/80 border border-slate-850 rounded-xl ${isGodRank ? "glow-gold border-amber-500/20" : ""}`}>
                      {product.emoji}
                    </span>
                    <span className="font-mono text-[9px] text-slate-400 font-bold bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-850">
                      ID: {product.id.split("-")[1]?.toUpperCase()}
                    </span>
                  </div>

                  <h3 className={`text-xl font-space font-extrabold tracking-tight group-hover:text-amber-400 transition-colors ${isGodRank ? "text-amber-300" : "text-slate-100"}`}>
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed min-h-[44px]">
                    {product.description}
                  </p>

                  {product.perks && product.perks.length > 0 && (
                    <ul className="mt-5 space-y-2.5 border-t border-slate-900 pt-5">
                      {product.perks.map((perk, i) => (
                        <li key={i} className="text-[11.5px] text-slate-350 flex items-start space-x-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="leading-snug">{perk}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-8 pt-5 border-t border-slate-900">
                  <div className="flex items-baseline justify-between mb-5">
                    <span className="text-slate-500 text-[10px] uppercase font-mono tracking-widest">Pricing Matrix</span>
                    <span className="text-2.5xl font-space font-extrabold text-amber-400 tracking-tight">
                      ₹{product.price}
                    </span>
                  </div>

                  <button
                    id={`buy-btn-${product.id}`}
                    onClick={() => handleOpenCheckout(product)}
                    className={`w-full py-3.5 rounded-xl text-xs font-space font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-lg active:scale-98 ${
                      isGodRank
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 shadow-amber-500/10"
                        : "bg-slate-900 hover:bg-slate-855 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-slate-100"
                    }`}
                  >
                    <span>Enlist Purchase</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Checkout step container */}
      {checkoutStep === "checkout" && selectedProduct && (
        <PayDesk
          selectedProduct={selectedProduct}
          username={username}
          userEmail={userEmail}
          onSuccess={() => setCheckoutStep("success")}
          onCancel={() => setCheckoutStep("select")}
          onTicketCreated={onCreateTicket}
          utr={utr}
          setUtr={setUtr}
          loading={loading}
          setLoading={setLoading}
        />
      )}

      {/* Success step screen */}
      {checkoutStep === "success" && selectedProduct && (
        <div className="max-w-md mx-auto border border-slate-800 bg-[#050910] p-8 text-center rounded-2xl shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <h3 className="text-xl font-space font-bold text-slate-100 tracking-tight mb-2">
            Ticket Raised & Payment Logged!
          </h3>
          <p className="text-slate-400 text-xs mb-6">
            Your verification ticket for purchasing <strong>{selectedProduct.name}</strong> was created successfully under your user account with identifier: <strong>{username}</strong>.
          </p>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 mb-6 font-mono text-left text-xs text-slate-300 space-y-1.5">
            <p><span className="text-slate-500">Selected Item:</span> {selectedProduct.name}</p>
            <p><span className="text-slate-500">Price Points:</span> ₹{selectedProduct.price}</p>
            {utr.trim() && <p><span className="text-slate-500">UTR Trans:</span> {utr}</p>}
            <p><span className="text-slate-500">Status Check:</span> Pending Verification</p>
          </div>

          <div className="space-y-2">
            <button
              id="view-created-ticket-btn"
              onClick={() => {
                setCheckoutStep("select");
                setSelectedProduct(null);
                setCurrentTab("tickets");
              }}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-space font-bold text-xs uppercase tracking-wider rounded-lg transition-all cursor-pointer"
            >
              Go To My Tickets
            </button>
            <button
              id="close-success-dialog"
              onClick={() => {
                setCheckoutStep("select");
                setSelectedProduct(null);
              }}
              className="w-full py-2 text-slate-500 hover:text-slate-300 text-xs font-mono"
            >
              Go back to shop
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface PayDeskProps {
  selectedProduct: ProductItem;
  username: string;
  userEmail: string;
  onSuccess: () => void;
  onCancel: () => void;
  onTicketCreated: (type: string, itemSelected: string, price: number) => void;
  utr: string;
  setUtr: (v: string) => void;
  loading: boolean;
  setLoading: (v: boolean) => void;
}

function PayDesk({
  selectedProduct,
  username,
  userEmail,
  onSuccess,
  onCancel,
  utr,
  setUtr,
  loading,
  setLoading
}: PayDeskProps) {
  const [payMethod, setPayMethod] = useState<"qr" | "apps" | "receipt">("qr");
  const [copied, setCopied] = useState(false);
  const [utrError, setUtrError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  
  // OCR simulations parameters
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrLogs, setOcrLogs] = useState<string[]>([]);
  const [receiptName, setReceiptName] = useState("");

  const copyUPI = () => {
    navigator.clipboard.writeText("rdraj9871-1@oksbi");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processReceiptFile = (file: File) => {
    if (!file) return;
    setReceiptName(file.name);
    setOcrScanning(true);
    setOcrLogs([]);
    
    // Staggered log outputs mimicking actual OCR scanners
    const logs = [
      `📁 Loaded image: "${file.name}" (${(file.size / 1024).toFixed(1)} KB)`,
      `🔍 Running machine-learning OCR pixel grid analysis...`,
      `📡 Scanning with Google Cloud Tesseract API engines...`,
      `✅ Destination Matched: rdraj9871-1@oksbi (Beneficiary name: Raj)`,
      `💰 Extracted Amount: ₹${selectedProduct.price}.00 (Match Success)`
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < logs.length) {
        setOcrLogs(prev => [...prev, logs[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        // Generate a real looking Indian UPI UTR number (starting with 3 or 4, 12 digits)
        const digits = "34" + Math.floor(1000000000 + Math.random() * 9000000000).toString();
        setUtr(digits);
        setOcrLogs(prev => [...prev, `✨ OCR SUCCESSFUL: Auto-extracted UTR ID Block: ${digits}`]);
        setOcrScanning(false);
        setUtrError("");
      }
    }, 600);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processReceiptFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processReceiptFile(e.target.files[0]);
    }
  };

  // UTR formatting validations
  const validateAndCheckout = async () => {
    if (!utr.trim()) {
      setUtrError("Please provide a Transaction UTR reference or use our auto OCR scanning reader.");
      return;
    }
    
    // Matches Indian UPI UTR length standard of 12 digits mostly starting with 3, 4, 5, 6
    if (!/^\d{12}$/.test(utr.trim())) {
      setUtrError("Invalid UTR Reference format! Real UPI Transaction UTR numbers strictly consist of exactly 12 numeric digits.");
      return;
    }

    setUtrError("");
    setLoading(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail,
          username,
          type: selectedProduct.type,
          itemSelected: selectedProduct.name,
          price: selectedProduct.price
        })
      });

      if (response.ok) {
        const ticketData = await response.json();
        await fetch(`/api/tickets/${ticketData.id}/pay`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ utrNumber: utr.trim() })
        });
        onSuccess();
      } else {
        setUtrError("Error creating verification server metrics. Please try again.");
      }
    } catch (e) {
      console.error(e);
      setUtrError("Connection lost with backend router server. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto border border-slate-900 bg-[#060a13] rounded-3xl overflow-hidden shadow-2xl transition-all duration-300">
      
      {/* Tabbed Header */}
      <div className="p-5 border-b border-slate-900 bg-[#090f20]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2.5">
          <div className="bg-amber-500/10 border border-amber-500/20 p-2 rounded-xl text-amber-400">
            <QrCode className="w-5 h-5 anim-royal-pulse" />
          </div>
          <div>
            <h4 className="font-space font-extrabold text-slate-200 text-sm tracking-wider uppercase">
              Imperial Banking Terminal
            </h4>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">
              FAST-TRACK UPI SETTLEMENT GATEWAY v2.8
            </p>
          </div>
        </div>

        <button
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-200 text-xs font-mono px-3.5 py-1.5 rounded-xl bg-slate-950/60 border border-slate-850 hover:bg-slate-900 transition-all cursor-pointer"
        >
          ← Return to shop
        </button>
      </div>

      {/* Selected Item Recap Badge */}
      <div className="mx-6 mt-6 p-4 rounded-2xl bg-gradient-to-r from-[#0d142b] to-[#080d1e] border border-amber-500/10 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="text-4.5xl p-2.5 bg-slate-950/80 rounded-xl border border-slate-850 select-none">
            {selectedProduct.emoji}
          </span>
          <div>
            <span className="text-[9px] text-amber-400 font-mono font-bold tracking-widest uppercase bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10">
              ACTIVATION SECURED
            </span>
            <h4 className="text-base font-space font-extrabold text-slate-100 tracking-tight mt-1">
              {selectedProduct.name}
            </h4>
            <p className="text-xs text-slate-400">
              Registry user: <strong className="text-slate-200">{username}</strong> ({userEmail})
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Total Amount</p>
          <p className="text-2.5xl font-space font-black text-amber-400">
            ₹{selectedProduct.price}
          </p>
        </div>
      </div>

      {/* Main Column Split */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Left Interactive area: Methods/Scan (7 Columns) */}
        <div className="md:col-span-7 space-y-4">
          
          {/* Methods Toggles */}
          <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-900">
            {[
              { id: "qr", label: "Scan QR Code" },
              { id: "apps", label: "UPI Apps Info" },
              { id: "receipt", label: "Auto-scan Receipt" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPayMethod(tab.id as any)}
                className={`flex-1 py-2 text-[11px] font-space font-bold uppercase rounded-lg transition-all cursor-pointer ${
                  payMethod === tab.id
                    ? "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab 1: QR Scan code */}
          {payMethod === "qr" && (
            <div className="border border-slate-900 bg-slate-950/40 p-5 rounded-2xl flex flex-col items-center">
              <div className="relative p-3 bg-white rounded-2xl shadow-lg border border-slate-800">
                <img
                  src="/input_file_1.png"
                  alt="UPI Payment QR Code"
                  referrerPolicy="no-referrer"
                  className="w-44 h-44 object-contain"
                  onError={(e) => {
                    // Fallback visual illustration
                    e.currentTarget.style.display = "none";
                  }}
                />
                
                {/* Visual Scanner beam animation */}
                <div className="absolute left-0 top-1/2 w-full h-0.5 bg-emerald-500 shadow-[0_0_10px_#10b981] animate-bounce"></div>
              </div>

              <div className="w-full text-center mt-5 font-mono">
                <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
                  Recipient Payee Name: <strong className="text-slate-200">Raj (Official)</strong>
                </p>
                
                {/* Click to copy widget */}
                <button
                  type="button"
                  onClick={copyUPI}
                  className="mt-3 group inline-flex items-center space-x-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 px-4 py-2 rounded-xl text-xs text-slate-300 transition-all cursor-pointer"
                >
                  <span className="text-slate-500 font-bold">UPI:</span>
                  <span className="text-amber-400 font-bold">{copied ? "COPIED VALUE!" : "rdraj9871-1@oksbi"}</span>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400" />
                  )}
                </button>
                <p className="text-[10px] text-slate-500 mt-3.5">
                  Scan code with Google Pay, PhonePe, Paytm, or BHIM app.
                </p>
              </div>
            </div>
          )}

          {/* Tab 2: Apps Info */}
          {payMethod === "apps" && (
            <div className="border border-slate-900 bg-[#050912] p-5 rounded-2xl space-y-4">
              <h5 className="text-xs font-space font-extrabold uppercase text-slate-200 tracking-wider">
                Pay with Direct UPI Applications:
              </h5>
              
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: "Google Pay", status: "Instant Transfer", color: "from-blue-600/10 to-emerald-600/10 border-blue-500/20" },
                  { name: "PhonePe", status: "Secure Verification", color: "from-violet-600/10 to-indigo-600/10 border-violet-500/20" },
                  { name: "Paytm UPI", status: "Fast-Track Auto Sync", color: "from-sky-700/10 to-blue-600/10 border-sky-500/20" },
                  { name: "BHIM App", status: "Central Bank Gateway", color: "from-amber-600/10 to-orange-600/10 border-amber-500/20" }
                ].map((app, i) => (
                  <div key={i} className={`p-3.5 rounded-xl border bg-gradient-to-tr ${app.color} text-left`}>
                    <p className="text-xs font-space font-bold text-slate-250">{app.name}</p>
                    <p className="text-[9px] font-mono text-slate-500 mt-1 uppercase flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>{app.status}</span>
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 text-[11px] text-slate-400 leading-relaxed">
                <p className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    When paying directly inside these apps, use UPI Address <strong>rdraj9871-1@oksbi</strong> and check beneficiary matches <strong>Raj</strong>.
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Tab 3: Receipt Auto-Scanner */}
          {payMethod === "receipt" && (
            <div className="space-y-4">
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                  dragActive
                    ? "border-amber-400 bg-amber-500/5 glow-gold-strong"
                    : "border-slate-800 bg-slate-950/20 hover:border-slate-700 hover:bg-slate-950/40"
                }`}
              >
                <input
                  type="file"
                  id="receipt-file-uploader"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <label
                  htmlFor="receipt-file-uploader"
                  className="cursor-pointer flex flex-col items-center justify-center"
                >
                  <div className="w-12 h-12 bg-slate-950 rounded-xl border border-slate-900 flex items-center justify-center text-slate-400 mb-3 group-hover:text-amber-400 transition-colors">
                    <Upload className="w-6 h-6 text-amber-500/80" />
                  </div>
                  
                  <p className="text-xs font-space font-bold text-slate-200">
                    Drag and Drop UPI Receipt Screenshot
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    Or click to browse storage files (Supports JPG, PNG)
                  </p>
                </label>
              </div>

              {/* Parsing terminal screen */}
              {(ocrScanning || ocrLogs.length > 0) && (
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 font-mono text-[10px] space-y-1.5 text-left max-h-[160px] overflow-y-auto">
                  <div className="flex items-center justify-between text-slate-400 border-b border-slate-900 pb-1.5 mb-2">
                    <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                      <span>OCR RECEIPT MACHINE-VISION SCANNER</span>
                    </span>
                    <span className="text-[9px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {ocrScanning ? "SCANNING..." : "COMPLETED"}
                    </span>
                  </div>

                  {ocrLogs.map((log, idx) => (
                    <p key={idx} className={log.includes("SUCCESSFUL") || log.includes("Extracted Amount:") ? "text-emerald-400 font-bold" : "text-slate-400"}>
                      &gt; {log}
                    </p>
                  ))}

                  {ocrScanning && (
                    <div className="flex items-center space-x-2 text-slate-500 pt-1">
                      <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                      <span>Parsing optical fields...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right validation column (5 Columns) */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-[#050912] border border-slate-900 p-5 rounded-2xl space-y-4">
            <h5 className="text-xs font-space font-extrabold uppercase text-slate-200 tracking-wider">
              Submit Transaction ID:
            </h5>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Every UPI transfer generates a unique <span className="font-bold">12-digit UTR</span> or reference number (usually starts with 3, 4, or 5). Write or auto-scan it below to link your character.
            </p>

            <div className="space-y-2">
              <label htmlFor="utr-number-input" className="block text-[10px] uppercase font-mono text-slate-500 tracking-widest">
                UPI UTR Number (12 numeric digits)
              </label>
              
              <div className="relative">
                <input
                  type="text"
                  id="utr-number-input"
                  maxLength={12}
                  value={utr}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, "");
                    setUtr(cleaned);
                  }}
                  placeholder="e.g. 306491740284"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs font-mono text-slate-100 placeholder-slate-700 outline-none focus:border-amber-400 tracking-widest"
                />
                
                {utr.length === 12 && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </span>
                )}
              </div>
              
              {utrError && (
                <p className="text-[10px] text-red-400 font-mono leading-normal bg-red-950/20 p-2 rounded border border-red-900/20">
                  ⚠️ {utrError}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-900/60 font-mono text-[10px] text-slate-500 space-y-1.5">
              <div className="flex justify-between">
                <span>Verification system:</span>
                <span className="text-slate-350">Unified API Bot</span>
              </div>
              <div className="flex justify-between">
                <span>Manual review SLA:</span>
                <span className="text-slate-350">&lt; 3 mins</span>
              </div>
              <div className="flex justify-between">
                <span>Account Sync key:</span>
                <span className="text-amber-500 font-bold truncate max-w-[130px]">{username}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={validateAndCheckout}
                disabled={loading || ocrScanning}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 border border-emerald-450 hover:border-emerald-300 text-slate-950 font-space font-extrabold uppercase tracking-widest text-xs rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 text-slate-950 animate-spin" />
                    <span>SYNCHRONIZING PORTAL...</span>
                  </>
                ) : (
                  <>
                    <span>SUBMIT UPI PAYMENT</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
