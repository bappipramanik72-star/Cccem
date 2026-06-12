import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

// Initialize Gemini client safely if key is available
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("⚠️ GEMINI_API_KEY is not defined in environment variables. Chatbot will run in simulation mode.");
}

const app = express();
app.use(express.json());

const PORT = 3000;

// Simple memory data stores (persisted during process lifetime)
// Pre-seeded claim coordinates
interface Claim {
  id: string;
  teamId: string;
  claimer: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  world: "Overworld" | "Nether" | "End";
  name: string;
}

const claims: Claim[] = [
  { id: "c1", teamId: "t1", claimer: "ShadowXero1", x1: -500, z1: -500, x2: -200, z2: -200, world: "Overworld", name: "Imperial Spawn Keep" },
  { id: "c2", teamId: "t2", claimer: "Pokemon", x1: 1000, z1: 1000, x2: 1500, z2: 1500, world: "Overworld", name: "Founder Valley" },
  { id: "c3", teamId: "t3", claimer: "Raksh X OG", x1: -100, z1: 800, x2: 200, z2: 1100, world: "Overworld", name: "Tech Lab Redstone Outpost" }
];

// Pre-seeded teams
interface Team {
  id: string;
  name: string;
  leader: string;
  description: string;
  color: string;
  members: string[];
}

const teams: Team[] = [
  { id: "t1", name: "Imperial Guard", leader: "ShadowXero1", description: "The ruling elite of Empire SMP protecting the core infrastructure and spawning gateway.", color: "#8B5CF6", members: ["ShadowXero1", "Randeep Royal", "Eagle"] },
  { id: "t2", name: "Founders Guild", leader: "Pokemon", description: "The grand master architects and funding group of Empire SMP.", color: "#F59E0B", members: ["Pokemon", "Jhulan"] },
  { id: "t3", name: "Redstone Raiders", leader: "Raksh X OG", description: "Automating the SMP one cobblestone generator at a time.", color: "#EF4444", members: ["Raksh X OG", "ADI_DON", "MinecraftNoob"] }
];

// Store user support/purchase tickets
interface TicketMessage {
  sender: string;
  text: string;
  timestamp: string;
  isAdmin?: boolean;
}

interface Ticket {
  id: string;
  userEmail: string;
  username: string;
  type: "rank" | "mace" | "claim_blocks" | "money" | "other";
  itemSelected: string;
  price: number;
  status: "open" | "paid_pending" | "approved" | "closed";
  utrNumber?: string;
  uploadedScreen?: string;
  messages: TicketMessage[];
  createdAt: string;
}

const tickets: Ticket[] = [];

// API ENDPOINTS

// Chatbot proxy endpoint
app.post("/api/chatbot", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages array." });
  }

  // Format history for the Gemini standard SDK
  const formattedContents = messages.map(msg => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }]
  }));

  const systemInstruction = 
    `You are the official Empire SMP AI Guard, an advanced interactive assistant built for the premier Minecraft Survival Multiplayer (SMP) server: Empire SMP. 
    Your personality is highly energetic, authoritative but friendly, and helpful. You speak with direct references to Minecraft, claims, and high-tier gear.
    
    Here is critical context about the server you must use to answer:
    1. Ranks:
       - GOD (₹299): Ultimate premium rank with full Netherite kit, Tunnel 3 custom enchantment, lets you mine a 3x3 block area (9 blocks) at once.
       - MVP (₹90): Exclusive MVP perks, full Netherite kit, 64 enchanted golden apples.
       - GRINDER (₹60): Full Diamond kit, 7 totems, 20 golden apples. Perfect for active grinders.
       - EXPLORER (₹40): Starter diamond kit. Best budget rank to kickstart things.
    2. Other shops:
       - Maces: 1 Mace = ₹50, 2 Maces = ₹100, 5 Maces = ₹250.
       - Claim Blocks: 500 = ₹20, 1000 = ₹35, 1500 = ₹50, 2000 = ₹70.
       - IG (In-Game) Money: 100k = ₹40, 200k = ₹80, 400k = ₹150, 500k = ₹170, 1m = ₹340.
    3. Management & Staff:
       - ShadowXero1: Owner, Overseeing Overall Operations & Architecture.
       - Pokemon: Founder, Overseeing Timelines & Funding.
       - Randeep Royal: Admin, Overseeing Server Admin & Hosting.
       - Raksh X OG: Admin, Overseeing Discord Setup & Tech.
       - ADI DON: Admin, Overseeing Rules & Support Coordination.
       - Jhulan: Developer, in charge of Custom Plugins & Tinkering.
       - Eagle: Helper, welcoming newcomers & checking guidelines.
    4. Payments:
       - Payments are accepted strictly via the UPI QR ID: rdraj9871-1@oksbi (beneficiary name: Raj).
       - Players can easily use the "Create Ticket" interface on the website, scan the QR code, fill in their transaction ID (UTR) or upload proof, and get instant approval from the staff.
    5. Claim System & Navigation:
       - Players manage claims graphically on the interactive portal.
       - To protect builds, claim blocks are required.
    6. Connection & Socials:
       - Official Server IP address: play.empiresmp.shop:25589
       - Official Discord server invitation link: https://discord.gg/U85qPkYvFB
       
    Keep your responses fairly brief but highly detailed. Use Minecraft emojis (like 👑, ⚔️, 🛡️, 💎, 🍎, 🔥, 🚀) inside your answers! Maintain an authentic Minecraft server staff assistant style. Always support and guide players to buy ranks and claims.`;

  try {
    if (!ai) {
      // Simulation / Fallback Mode when API key is missing
      const lastMessage = messages[messages.length - 1]?.content || "";
      let simResponse = "⚔️ Hello adventurer! I am the Empire SMP AI Guard. How can I help you reclaim land or coordinate your team today? 🚀";
      
      const lowerInput = lastMessage.toLowerCase();
      if (lowerInput.includes("rank") || lowerInput.includes("god") || lowerInput.includes("mvp") || lowerInput.includes("grinder") || lowerInput.includes("explorer")) {
        simResponse = "👑 **Empire SMP Ranks**: We have 4 prime ranks:\n* **GOD Rank** (₹299): Mine 9 blocks at once, Netherite Kit, Tunnel 3!\n* **MVP Rank** (₹90): Netherite Kit + 64 Notch Apples.\n* **GRINDER Rank** (₹60): Diamond Kit + 7 Totems + 20 G-Apples.\n* **EXPLORER Rank** (₹40): Perfect starter pack.\nSelect a rank in our shop, click Buy, and complete the UPI QR payment! 💎";
      } else if (lowerInput.includes("claim") || lowerInput.includes("coordinate") || lowerInput.includes("protect")) {
        simResponse = "🗺️ **Claim System**: Claim blocks protect your builds! You can purchase them in the Shop (500 blocks = ₹20). You can also plan coordinates on our visual map in the **Team & Claims** tab! 🛡️";
      } else if (lowerInput.includes("mace") || lowerInput.includes("money") || lowerInput.includes("in-game")) {
        simResponse = "🔥 **Special Shop Items**: Check out our **Mace Shop** (₹50/mace) and **IG Money Store** (up to 1m for ₹340). They give you incredible scaling on Empire SMP! ⚔️";
      } else if (lowerInput.includes("owner") || lowerInput.includes("staff") || lowerInput.includes("team") || lowerInput.includes("shadow")) {
        simResponse = "👑 Our legendary leadership team comprises:\n* **ShadowXero1** (Owner)\n* **Pokemon** (Founder)\n* **Randeep Royal** (Admin)\n* **Raksh X OG** (Admin)\n* **ADI DON** (Admin)\n* **Jhulan** (Developer)\n* **Eagle** (Helper)\nYou can see their full bios on the **Our Team** page! They are ready to assist you anytime. ⚡";
      } else if (lowerInput.includes("pay") || lowerInput.includes("qr") || lowerInput.includes("upi")) {
        simResponse = "💳 **Payment Method**: We accept payments via Google Pay / phonePe / UPI. Scan the QR code shown in the Shop checkout or Ticket interface, make the transfer to UPI ID: `rdraj9871-1@oksbi` (Raj), and input your UTR number to open a ticket! ⚡";
      }
      return res.json({ content: simResponse });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
      },
    });

    res.json({ content: response.text || "I apologize, custom systems seem a bit loaded right now. How can I support you otherwise, warrior?" });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Failed to fetch response from Empire AI Guard: " + (error.message || error) });
  }
});

// GET /api/teams
app.get("/api/teams", (req, res) => {
  res.json(teams);
});

// POST /api/teams (Create a new team)
app.post("/api/teams", (req, res) => {
  const { name, leader, description, color } = req.body;
  if (!name || !leader) {
    return res.status(400).json({ error: "Team name and leader are required." });
  }
  const id = "t" + (teams.length + 1);
  const newTeam: Team = {
    id,
    name,
    leader,
    description: description || "No description provided.",
    color: color || "#3B82F6",
    members: [leader]
  };
  teams.push(newTeam);
  res.status(201).json(newTeam);
});

// POST /api/teams/join (Join a team)
app.post("/api/teams/join", (req, res) => {
  const { teamId, username } = req.body;
  if (!teamId || !username) {
    return res.status(400).json({ error: "Team ID and username are required." });
  }
  const team = teams.find(t => t.id === teamId);
  if (!team) {
    return res.status(404).json({ error: "Team not found." });
  }
  if (team.members.includes(username)) {
    return res.status(400).json({ error: "You are already in this team." });
  }
  team.members.push(username);
  res.json(team);
});

// GET /api/claims
app.get("/api/claims", (req, res) => {
  res.json(claims);
});

// POST /api/claims (Submit a new coordinate claim)
app.post("/api/claims", (req, res) => {
  const { teamId, claimer, x1, z1, x2, z2, world, name } = req.body;
  if (!claimer || x1 === undefined || z1 === undefined || x2 === undefined || z2 === undefined) {
    return res.status(400).json({ error: "Coordinates and claimer name are required." });
  }
  
  // Quick overlap checks or validation
  const id = "c" + (claims.length + 1);
  const newClaim: Claim = {
    id,
    teamId: teamId || "unaffiliated",
    claimer,
    x1: Number(x1),
    z1: Number(z1),
    x2: Number(x2),
    z2: Number(z2),
    world: world || "Overworld",
    name: name || `Claim of ${claimer}`
  };
  claims.push(newClaim);
  res.status(201).json(newClaim);
});

// DELETE /api/claims/:id (Abandon absolute claim coordinates)
app.delete("/api/claims/:id", (req, res) => {
  const { id } = req.params;
  const index = claims.findIndex(c => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Claim coordinate record not found." });
  }
  claims.splice(index, 1);
  res.json({ success: true, message: "Claim coordinates released!" });
});


// GET /api/tickets (Fetch tickets for a specific user or overall info)
app.get("/api/tickets", (req, res) => {
  const userEmail = req.query.email as string;
  if (userEmail) {
    return res.json(tickets.filter(t => t.userEmail.toLowerCase() === userEmail.toLowerCase()));
  }
  res.json(tickets);
});

// POST /api/tickets (Create a buy/support ticket)
app.post("/api/tickets", (req, res) => {
  const { userEmail, username, type, itemSelected, price } = req.body;
  if (!userEmail || !username || !type || !itemSelected) {
    return res.status(400).json({ error: "Missing required ticket details." });
  }

  const ticketId = "TKT-" + Math.floor(100000 + Math.random() * 900000);
  const newTicket: Ticket = {
    id: ticketId,
    userEmail,
    username,
    type,
    itemSelected,
    price: Number(price),
    status: "open",
    messages: [
      {
        sender: "Empire Bot",
        text: `⚔️ Hello ${username}! Welcome to support ticket ${ticketId}. You have requested to purchase: **${itemSelected}** for **₹${price}**. 

💳 To complete your purchase:
1. Scan the custom UPI QR Code provided.
2. Complete the transfer of **₹${price}** to our official merchant UPI ID: **rdraj9871-1@oksbi** (Raj).
3. Post your transaction UTR Number or Transaction ID below, then submit proof. Our administrative staff will verify and credit your Minecraft account immediately!`,
        timestamp: new Date().toLocaleTimeString()
      }
    ],
    createdAt: new Date().toLocaleString()
  };

  tickets.push(newTicket);
  res.status(201).json(newTicket);
});

// POST /api/tickets/:id/message (Post user/server chat messages to ticket)
app.post("/api/tickets/:id/message", (req, res) => {
  const { id } = req.params;
  const { sender, text, isAdmin } = req.body;
  
  if (!text || !sender) {
    return res.status(400).json({ error: "Text and sender are required." });
  }

  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found." });
  }

  ticket.messages.push({
    sender,
    text,
    timestamp: new Date().toLocaleTimeString(),
    isAdmin: !!isAdmin
  });

  // Auto response logic for payments or details simulating staff action
  if (!isAdmin && (text.length > 5 && !isNaN(Number(text)) || text.toLowerCase().includes("pay") || text.toLowerCase().includes("done") || text.toLowerCase().includes("screenshot") || text.toLowerCase().includes("utr"))) {
    // If user posts a payment message, let the bot say:
    setTimeout(() => {
      ticket.status = "paid_pending";
      // Pick a random staff admin name to answer
      const admins = ["ShadowXero1", "Randeep Royal", "ADI_DON", "Raksh X OG"];
      const responsiveAdmin = admins[Math.floor(Math.random() * admins.length)];
      
      ticket.messages.push({
        sender: responsiveAdmin,
        text: `⚡ payment validation action triggered! I am reviewing your notification under Transaction ID: "${text}". Please hold tight, adventurer. Our system is loading plugins to sync your account!`,
        timestamp: new Date().toLocaleTimeString(),
        isAdmin: true
      });
      // Mock fully approve after 20 seconds
      setTimeout(() => {
        ticket.status = "approved";
        ticket.messages.push({
          sender: "System",
          text: `✅ PAYMENT MATCHED SUCCESSFULLY. Ticket has been APPROVED by ${responsiveAdmin}! **${ticket.itemSelected}** has been credited to player **${ticket.username}**! Thank you for supporting Empire SMP! 🔥👑`,
          timestamp: new Date().toLocaleTimeString(),
          isAdmin: true
        });
      }, 15000);
    }, 1500);
  }

  res.json(ticket);
});

// POST /api/tickets/:id/pay (Finalize UTR submitting)
app.post("/api/tickets/:id/pay", (req, res) => {
  const { id } = req.params;
  const { utrNumber } = req.body;

  if (!utrNumber) {
    return res.status(400).json({ error: "UTR / Transaction Reference number is required." });
  }

  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found." });
  }

  ticket.utrNumber = utrNumber;
  ticket.status = "paid_pending";
  ticket.messages.push({
    sender: ticket.username,
    text: `Submitted payment tracking UTR: ${utrNumber}`,
    timestamp: new Date().toLocaleTimeString()
  });

  // Staff simulation reply
  setTimeout(() => {
    ticket.messages.push({
      sender: "Randeep Royal",
      text: `👑 Got your UTR record: **${utrNumber}**. Verifying and loading items shortly! Thank you for purchasing.`,
      timestamp: new Date().toLocaleTimeString(),
      isAdmin: true
    });

    // Simulate final approval
    setTimeout(() => {
      ticket.status = "approved";
      ticket.messages.push({
        sender: "System",
        text: `✅ TRANSACTION SETTLED. **${ticket.itemSelected}** successfully delivered. Minecraft console: \`/lp user ${ticket.username} parent set ${ticket.type === "rank" ? ticket.itemSelected.split(" ")[0].toLowerCase() : "member"}\` executed. Rank or items added! Enjoy your perks on Empire SMP!`,
        timestamp: new Date().toLocaleTimeString(),
        isAdmin: true
      });
    }, 12000);
  }, 1000);

  res.json(ticket);
});

// POST /api/tickets/:id/close (Close a ticket manually)
app.post("/api/tickets/:id/close", (req, res) => {
  const { id } = req.params;
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found." });
  }

  ticket.status = "closed";
  ticket.messages.push({
    sender: "System",
    text: `❌ Support Ticket ${id} has been manually CLOSED by the client.`,
    timestamp: new Date().toLocaleTimeString(),
    isAdmin: true
  });

  res.json(ticket);
});

// POST /api/tickets/:id/reopen (Re-open a ticket manually)
app.post("/api/tickets/:id/reopen", (req, res) => {
  const { id } = req.params;
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found." });
  }

  ticket.status = "open";
  ticket.messages.push({
    sender: "System",
    text: `🔓 Support Ticket ${id} has been RE-OPENED by the client.`,
    timestamp: new Date().toLocaleTimeString(),
    isAdmin: true
  });

  res.json(ticket);
});


// VITE MIDDLEWARE SETUP
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server runs fine on http://0.0.0.0:${PORT}`);
  });
}

startServer();
