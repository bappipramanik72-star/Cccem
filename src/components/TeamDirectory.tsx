import React from "react";
import { ShieldAlert, Terminal, Hammer, UserCheck, Code, Eye, Sparkles } from "lucide-react";

interface StaffMember {
  name: string;
  role: "OWNER" | "FOUNDER" | "ADMIN" | "DEVELOPER" | "HELPER";
  quote: string;
  specialty: string;
  avatarSim: string; // Simulated 8-bit voxel gradient color setup
  icon: any;
}

const staff: StaffMember[] = [
  {
    name: "SHADOWXERO1",
    role: "OWNER",
    quote: '"Server Owner and Executive Administrator. Overseeing global systems, high-tier configurations, and keeping the network standard at its absolute peak."',
    specialty: "OVERALL OPERATIONS / ARCHITECTURE",
    avatarSim: "from-purple-600 to-indigo-800",
    icon: ShieldAlert
  },
  {
    name: "POKEMON",
    role: "FOUNDER",
    quote: '"Server Founder overseeing development timelines, core system operations, funding, and overall Empire SMP vision."',
    specialty: "EMPIRE SMP FOUNDER / FUNDING",
    avatarSim: "from-amber-500 to-red-600",
    icon: Sparkles
  },
  {
    name: "RANDEEP ROYAL",
    role: "ADMIN",
    quote: '"I am Cooking!" Overseeing daily server operations, player permissions, event coordinates, and premium tickets support.',
    specialty: "SERVER ADMINISTRATION / HOSTING",
    avatarSim: "from-orange-500 to-red-500",
    icon: Hammer
  },
  {
    name: "RAKSH X OG",
    role: "ADMIN",
    quote: '"Dc server making only [30r] dm me." Core administrator managing high-security roles, community discord setups, and support setups.',
    specialty: "DISCORD SETUP & BOT TECH",
    avatarSim: "from-blue-600 to-sky-400",
    icon: Terminal
  },
  {
    name: "コ:彡 ADI😈DON",
    role: "ADMIN",
    quote: '"Server Administrator focused on player safety, coordinate logging, spam control, and direct in-game player support."',
    specialty: "RULES & SUPPORT COORDINATION",
    avatarSim: "from-rose-600 to-purple-900",
    icon: UserCheck
  },
  {
    name: "JHULAN",
    role: "DEVELOPER",
    quote: '"Core Developer in charge of custom plugins integration, performance optimizations, bug patches, and API configurations."',
    specialty: "SERVER DEVELOPMENT",
    avatarSim: "from-emerald-500 to-teal-700",
    icon: Code
  },
  {
    name: "EAGLE",
    role: "HELPER",
    quote: '"Dedicated Helper answering user support tickets, welcoming newcomers, and verifying community guidelines compliance."',
    specialty: "SUPPORT & QUALITY ASSURANCE",
    avatarSim: "from-sky-500 to-indigo-600",
    icon: Eye
  }
];

export default function TeamDirectory() {
  const getBadgeStyle = (role: string) => {
    switch (role) {
      case "OWNER": return "bg-purple-500/10 border-purple-500/30 text-purple-400";
      case "FOUNDER": return "bg-amber-500/10 border-amber-500/30 text-amber-400";
      case "ADMIN": return "bg-red-500/10 border-red-500/30 text-red-400";
      case "DEVELOPER": return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
      case "HELPER": return "bg-sky-500/10 border-sky-500/30 text-sky-400";
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Directory Title */}
      <div className="text-center mb-10 max-w-2xl mx-auto">
        <h2 className="text-xl sm:text-2.5xl font-space font-bold tracking-tight text-slate-100 uppercase">
          ⚔️ Meet the Empire SMP Team ⚔️
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm mt-2 leading-relaxed">
          Our administrative staff and developers work diligently to support server hosting, manage Discord communities, and coordinate global survival dynamics.
        </p>
      </div>

      {/* Grid of members */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
        {staff.map((member) => {
          const IconComponent = member.icon;
          return (
            <div
              key={member.name}
              id={`staff-card-${member.name.toLowerCase()}`}
              className="group border border-slate-800/80 hover:border-slate-700 bg-[#070b12] rounded-2xl p-6 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col sm:flex-row gap-5 items-center sm:items-start"
            >
              {/* Retro 8-bit stylized head avatar with hover scaling */}
              <div className="shrink-0 relative">
                <div className={`w-20 h-20 rounded-xl bg-gradient-to-tr ${member.avatarSim} p-[3px] shadow-lg shadow-indigo-950/20 group-hover:scale-105 transition-transform duration-300`}>
                  {/* Inside voxel blocks representation */}
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center border border-slate-900 overflow-hidden relative">
                    <div className={`absolute bottom-0 w-full h-1/2 bg-gradient-to-t ${member.avatarSim} opacity-30`} />
                    <IconComponent className="w-8 h-8 text-slate-300 z-10" />
                  </div>
                </div>
                {/* Visual marker of online status */}
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-slate-950"></span>
                </span>
              </div>

              {/* Text content */}
              <div className="space-y-2 text-center sm:text-left flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <h3 className="font-space font-bold text-base text-slate-200 tracking-tight group-hover:text-amber-400 transition-colors">
                    {member.name}
                  </h3>
                  <span className={`inline-block self-center px-2 py-0.5 rounded text-[9px] font-space font-bold uppercase tracking-wider border select-none ${getBadgeStyle(member.role)}`}>
                    {member.role}
                  </span>
                </div>

                <p className="text-[11px] sm:text-xs text-slate-400 italic leading-relaxed min-h-[50px] font-medium">
                  {member.quote}
                </p>

                <div className="pt-3 border-t border-slate-900 flex flex-col gap-1">
                  <span className="text-[9px] text-slate-500 uppercase font-mono tracking-widest leading-none">
                    Specialty Focus
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-amber-500 font-space font-bold tracking-wider leading-none uppercase">
                    {member.specialty}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
