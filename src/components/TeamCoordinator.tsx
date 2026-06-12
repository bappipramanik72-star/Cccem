import React, { useState, useEffect, useRef } from "react";
import { UserPlus, PlusCircle, Globe, ShieldCheck, MapPin, Compass, Trash2, Layers, Check, Users } from "lucide-react";
import { Team, Claim } from "../types";

interface TeamCoordinatorProps {
  userEmail: string;
  username: string;
}

export default function TeamCoordinator({ userEmail, username }: TeamCoordinatorProps) {
  // Local state mirrored with API endpoints
  const [teams, setTeams] = useState<Team[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  
  // Registration triggers
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const [teamColor, setTeamColor] = useState("#8B5CF6");

  const [claimName, setClaimName] = useState("");
  const [claimX1, setClaimX1] = useState(0);
  const [claimZ1, setClaimZ1] = useState(0);
  const [claimX2, setClaimX2] = useState(100);
  const [claimZ2, setClaimZ2] = useState(100);
  const [claimWorld, setClaimWorld] = useState<"Overworld" | "Nether" | "End">("Overworld");
  const [claimTeam, setClaimTeam] = useState("");

  const [activeWorld, setActiveWorld] = useState<"Overworld" | "Nether" | "End">("Overworld");

  // Grid / Map Canvas sizing & references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 400, height: 400 });

  // Load claims and teams on component mount
  const loadData = async () => {
    try {
      const [teamsRes, claimsRes] = await Promise.all([
        fetch("/api/teams"),
        fetch("/api/claims")
      ]);
      if (teamsRes.ok) setTeams(await teamsRes.json());
      if (claimsRes.ok) setClaims(await claimsRes.json());
    } catch (e) {
      console.error("Failed to load claims and teams coordination registries:", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ResizeObserver setup for the coordinate grid map layout
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        // Keep it square shaped for visual convenience
        const size = Math.max(Math.min(width, 420), 300);
        setCanvasDimensions({ width: size, height: size });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Map drawing effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvasDimensions;
    ctx.clearRect(0, 0, width, height);

    // Draw coordinate system background grid
    ctx.strokeStyle = "rgba(51, 65, 85, 0.45)";
    ctx.lineWidth = 1;
    const step = 20;

    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Add high-tech circular radar range indicators
    ctx.strokeStyle = "rgba(100, 116, 139, 0.15)";
    ctx.lineWidth = 1;
    for (let radius = 60; radius < width; radius += 60) {
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Centered axis indicators
    ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
    ctx.lineWidth = 1.5;
    // X Axis
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    // Z Axis (Vertical in Minecraft coordinates)
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    // Axis indicators
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("X+", width - 18, height / 2 - 6);
    ctx.fillText("X-", 6, height / 2 - 6);
    ctx.fillText("Z+", width / 2 + 6, height - 6);
    ctx.fillText("Z-", width / 2 + 6, 14);

    // Scaling conversion to fit coordinates matching claims inside a visual range e.g. -2000 to +2000
    const coordinateRange = 2500; // maps -2500 to +2500
    const scale = (coord: number, dimensionSize: number) => {
      // ratio: (coord + range) / (2 * range)
      const ratio = (coord + coordinateRange) / (coordinateRange * 2);
      return ratio * dimensionSize;
    };

    // Draw claim regions for currently highlighted world
    claims.filter(claim => claim.world === activeWorld).forEach((claim) => {
      const x1Sc = scale(claim.x1, width);
      const z1Sc = scale(claim.z1, height);
      const x2Sc = scale(claim.x2, width);
      const z2Sc = scale(claim.z2, height);

      const claimW = x2Sc - x1Sc;
      const claimH = z2Sc - z1Sc;

      // Find affiliated team color
      const affTeam = teams.find(t => t.id === claim.teamId);
      const color = affTeam ? affTeam.color : "#10B981";

      // Fill claiming square
      ctx.fillStyle = `${color}33`; // alpha opacity
      ctx.fillRect(x1Sc, z1Sc, claimW, claimH);

      // Border outline
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x1Sc, z1Sc, claimW, claimH);

      // Mini text tag
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px system-ui";
      // Render text at top corner of claim
      ctx.fillText(claim.name.substring(0, 14), x1Sc + 4, z1Sc + 12);
    });

  }, [claims, teams, activeWorld, canvasDimensions]);

  // Submission handles
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;

    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: teamName,
          leader: username,
          description: teamDesc,
          color: teamColor
        })
      });

      if (response.ok) {
        setTeamName("");
        setTeamDesc("");
        setTeamColor("#8B5CF6");
        setShowTeamModal(false);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinTeam = async (teamId: string) => {
    try {
      const response = await fetch("/api/teams/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, username })
      });

      if (response.ok) {
        loadData();
      } else {
        const err = await response.json();
        alert(err.error || "Cannot join team");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimName.trim()) return;

    try {
      const response = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: claimTeam || undefined,
          claimer: username,
          x1: claimX1,
          z1: claimZ1,
          x2: claimX2,
          z2: claimZ2,
          world: claimWorld,
          name: claimName
        })
      });

      if (response.ok) {
        setClaimName("");
        setClaimX1(0);
        setClaimZ1(0);
        setClaimX2(100);
        setClaimZ2(100);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteClaim = async (claimId: string) => {
    if (!confirm("Are you sure you want to abandon these coordinates?")) return;
    try {
      const response = await fetch(`/api/claims/${claimId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Intro section */}
      <div className="mb-8">
        <h2 className="text-xl sm:text-2xl font-space font-bold tracking-tight text-slate-100 uppercase">
          Empire Coordinate Claim & Teams System
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Coordinate team rosters, prevent claim line-crossing on the map coordinate layout, and check active server boundaries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Map and coordinate inputs is 7 columns */}
        <div className="lg:col-span-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#060a12] border border-slate-800 rounded-2xl p-6">
            
            {/* Map Canvas Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-space font-bold tracking-wider text-slate-300">
                  Visual Claim Grid (-2500, +2500)
                </span>
                
                {/* World selectors */}
                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px] uppercase font-mono font-bold">
                  {(["Overworld", "Nether", "End"] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => setActiveWorld(w)}
                      className={`px-2 py-1 rounded transition-all cursor-pointer ${
                        activeWorld === w ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              {/* Responsive Container for canvas sizing */}
              <div
                ref={containerRef}
                className="w-full flex items-center justify-center p-3.5 bg-slate-950 border border-slate-900 rounded-xl"
              >
                <canvas
                  ref={canvasRef}
                  width={canvasDimensions.width}
                  height={canvasDimensions.height}
                  className="rounded border border-slate-800/80 cursor-crosshair max-w-full bg-slate-950/40"
                />
              </div>
              <p className="text-[10px] text-slate-500 text-center font-mono">
                Visual scaled coordinate canvas. Colored areas match official team claims.
              </p>
            </div>

            {/* Input Form Column */}
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-space font-bold text-slate-200 uppercase mb-4 pb-2 border-b border-slate-900 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-500" />
                  <span>Claim Territory coordinates</span>
                </h3>

                <form onSubmit={handleCreateClaim} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                      Claim Area Name
                    </label>
                    <input
                      type="text"
                      required
                      value={claimName}
                      onChange={(e) => setClaimName(e.target.value)}
                      placeholder="e.g. Iron Forge Fortress"
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                        X1 Coordinate
                      </label>
                      <input
                        type="number"
                        required
                        value={claimX1}
                        onChange={(e) => setClaimX1(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                        Z1 Coordinate
                      </label>
                      <input
                        type="number"
                        required
                        value={claimZ1}
                        onChange={(e) => setClaimZ1(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                        X2 Coordinate
                      </label>
                      <input
                        type="number"
                        required
                        value={claimX2}
                        onChange={(e) => setClaimX2(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                        Z2 Coordinate
                      </label>
                      <input
                        type="number"
                        required
                        value={claimZ2}
                        onChange={(e) => setClaimZ2(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                        Dimension (World)
                      </label>
                      <select
                        value={claimWorld}
                        onChange={(e: any) => setClaimWorld(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 font-mono outline-none focus:border-amber-400"
                      >
                        <option value="Overworld">Overworld</option>
                        <option value="Nether">Nether</option>
                        <option value="End">End</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">
                        Affiliated Team
                      </label>
                      <select
                        value={claimTeam}
                        onChange={(e) => setClaimTeam(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 font-mono outline-none focus:border-amber-400"
                      >
                        <option value="">Unaffiliated</option>
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-space font-bold uppercase tracking-wider text-xs rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Post Coordinate Claim</span>
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Table display of claims list */}
          <div className="bg-[#060a12] border border-slate-800 rounded-2xl p-6">
            <h3 className="text-sm font-space font-bold text-slate-200 uppercase mb-4 pb-2 border-b border-slate-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Registered Claims Registry</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                    <th className="pb-3 pt-1">Claim Name</th>
                    <th className="pb-3 pt-1">World</th>
                    <th className="pb-3 pt-1">X Coordinates</th>
                    <th className="pb-3 pt-1">Z Coordinates</th>
                    <th className="pb-3 pt-1">Claimer</th>
                    <th className="pb-3 pt-1">Team Connection</th>
                    <th className="pb-3 pt-1 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {claims.map((claim) => {
                    const matchedTeam = teams.find(t => t.id === claim.teamId);
                    return (
                      <tr key={claim.id} className="hover:bg-slate-900/30">
                        <td className="py-3 font-medium text-slate-200">{claim.name}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                            claim.world === "Overworld" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                            claim.world === "Nether" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                            "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                          }`}>
                            {claim.world}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-slate-300">[{claim.x1}, {claim.x2}]</td>
                        <td className="py-3 font-mono text-slate-300">[{claim.z1}, {claim.z2}]</td>
                        <td className="py-3 text-slate-400 font-mono text-[11px]">{claim.claimer}</td>
                        <td className="py-3">
                          {matchedTeam ? (
                            <span className="flex items-center space-x-1.5 text-[11px]">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: matchedTeam.color }} />
                              <span className="text-slate-300">{matchedTeam.name}</span>
                            </span>
                          ) : (
                            <span className="text-slate-600 text-[10px] italic">Unaffiliated</span>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          {claim.claimer === username ? (
                            <button
                              onClick={() => handleDeleteClaim(claim.id)}
                              className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 cursor-pointer"
                              title="Abandon claim"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-slate-700 text-[10px]">Locked</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {claims.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                        No claims registered. Set coordinate blocks above to claim.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Team management system is 4 columns */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#050810] border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
              <h3 className="text-sm font-space font-bold text-slate-200 uppercase flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Empire Teams Directory</span>
              </h3>
              <button
                id="open-create-team-bt"
                onClick={() => setShowTeamModal(true)}
                className="text-[10px] px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 uppercase font-mono font-bold rounded hover:bg-slate-900 cursor-pointer"
              >
                Create Team
              </button>
            </div>

            <div className="space-y-4">
              {teams.map((team) => (
                <div
                  key={team.id}
                  id={`team-item-${team.id}`}
                  className="p-4 border border-slate-800/80 bg-slate-950/40 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: team.color }} />
                      <h4 className="font-space font-bold text-slate-200 text-xs">
                        {team.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      ID: {team.id}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-normal mb-3">
                    {team.description}
                  </p>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-900">
                    <div>
                      <span className="text-slate-500">Leader:</span>{" "}
                      <span className="font-mono text-amber-500 font-bold">{team.leader}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {team.members.length} member(s)
                    </div>
                  </div>

                  {/* Joined indicator / trigger Join */}
                  <div className="mt-3">
                    {team.members.includes(username) ? (
                      <span className="w-full py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-mono flex items-center justify-center space-x-1 uppercase tracking-wider">
                        <Check className="w-3.5 h-3.5" />
                        <span>Registered Member</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleJoinTeam(team.id)}
                        className="w-full py-1 text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800/80 text-amber-400 uppercase font-mono font-bold rounded tracking-wider cursor-pointer"
                      >
                        Join Team Guild
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Register Team Overlay Modal */}
      {showTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="max-w-md w-full border border-slate-800 bg-[#070c14] rounded-2xl shadow-2xl p-6">
            <h4 className="font-space font-bold text-base text-slate-100 uppercase mb-4">
              Register New Empire Team
            </h4>
            
            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-mono mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Iron Guard Alliance"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-mono mb-1">
                  Description
                </label>
                <textarea
                  value={teamDesc}
                  onChange={(e) => setTeamDesc(e.target.value)}
                  placeholder="What is your guild mission on Empire SMP?"
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-mono mb-1">
                  Primary Theme Color
                </label>
                <div className="flex items-center space-x-3.5">
                  <input
                    type="color"
                    value={teamColor}
                    onChange={(e) => setTeamColor(e.target.value)}
                    className="w-10 h-8 rounded border border-slate-800 bg-transparent cursor-pointer"
                  />
                  <span className="text-xs text-slate-300 font-mono">{teamColor}</span>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 font-mono cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-space font-bold uppercase rounded-lg cursor-pointer"
                >
                  Construct Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
