export interface Team {
  id: string;
  name: string;
  leader: string;
  description: string;
  color: string;
  members: string[];
}

export interface Claim {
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

export interface TicketMessage {
  sender: string;
  text: string;
  timestamp: string;
  isAdmin?: boolean;
}

export interface Ticket {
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

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  type: "rank" | "mace" | "claim_blocks" | "money";
  description: string;
  perks: string[];
  emoji: string;
}
