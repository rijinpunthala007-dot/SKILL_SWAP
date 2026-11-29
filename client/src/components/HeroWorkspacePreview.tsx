import {
  Bell,
  CheckCircle2,
  FileText,
  Home,
  MessageSquare,
  Send,
  Trophy,
  Users,
  Video,
} from 'lucide-react';
import { SkillSwapLogo } from './SkillSwapLogo';

const MINI_NAV = [
  { label: 'Dashboard', icon: Home, active: false },
  { label: 'Discover', icon: Users, active: false },
  { label: 'Requests', icon: Bell, active: false },
  { label: 'Messages', icon: MessageSquare, active: true },
  { label: 'Leaderboard', icon: Trophy, active: false },
] as const;

export function HeroWorkspacePreview() {
  return (
    <div
      aria-hidden="true"
      className="select-none pointer-events-none bg-[#F5F4F0] text-[#14231D] flex flex-col w-full"
    >
      {/* Window Top Bar */}
      <div className="h-8 bg-[#ECEAE4] border-b border-[#16302B]/10 px-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#16302B]/20" />
          <span className="w-2 h-2 rounded-full bg-[#16302B]/20" />
          <span className="w-2 h-2 rounded-full bg-[#16302B]/20" />
        </div>
        <span className="font-mono text-[11px] text-[#757D78] truncate">
          skiill-swaapp.vercel.app/chats
        </span>
        <div className="w-8" />
      </div>

      {/* App Shell Body */}
      <div className="flex min-h-0 flex-1">
        {/* Mini Left Sidebar */}
        <aside className="w-40 hidden sm:flex flex-col bg-white border-r border-[#16302B]/10 p-3 shrink-0">
          <div className="px-1 mb-4">
            <SkillSwapLogo size="sm" />
          </div>
          <nav className="space-y-1">
            {MINI_NAV.map(({ label, icon: Icon, active }) => (
              <div
                key={label}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-full text-[11px] font-medium ${
                  active ? 'bg-[#16302B] text-white font-semibold shadow-sm' : 'text-[#4A544F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Swap Chat Pane */}
        <div className="flex-1 min-w-0 bg-[#F5F4F0] flex flex-col">
          {/* Session Header */}
          <div className="bg-white border-b border-[#16302B]/10 px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#16302B] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                M
              </div>
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#14231D] truncate">Meera Nair</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#28A745] shrink-0" />
                </div>
                <p className="font-mono text-[10px] text-[#757D78] truncate">
                  React ⇄ UI/UX Design
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F4F0] border border-[#E5E4DF] text-[11px] font-medium text-[#1F2E28] shrink-0">
              <Video className="w-3 h-3 text-[#16302B]" />
              <span>Start video</span>
            </div>
          </div>

          {/* Realistic Student Swap Messages */}
          <div className="p-3 sm:p-4 space-y-2.5 flex-1 text-left">
            {/* Incoming */}
            <div className="max-w-[88%] bg-white border border-[#E5E4DF] rounded-2xl rounded-bl-sm px-3 py-2 text-[11px] sm:text-xs text-[#1F2E28] leading-relaxed shadow-sm">
              Just reviewed your React hooks repo—want to hop on a 20-min call after class?
            </div>

            {/* Outgoing */}
            <div className="ml-auto max-w-[85%] bg-[#16302B] rounded-2xl rounded-br-sm px-3 py-2 text-[11px] sm:text-xs text-[#F5F4F0] leading-relaxed">
              Works for me! I pushed the custom{' '}
              <code className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#264D45] text-[#EBF2EF] border border-white/10 inline-block">
                useDebounce
              </code>{' '}
              example too.
            </div>

            {/* Incoming with embedded attachment strip */}
            <div className="max-w-[92%] bg-white border border-[#E5E4DF] rounded-2xl rounded-bl-sm px-3 py-2 text-[11px] sm:text-xs text-[#1F2E28] leading-relaxed shadow-sm space-y-2">
              <p>Awesome, here&apos;s the Figma auto-layout deck for our design session.</p>
              <div className="bg-[#F5F4F0] border border-[#E5E4DF] rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <FileText className="w-3.5 h-3.5 text-[#D97736] shrink-0" />
                  <span className="font-mono text-[10px] font-medium text-[#14231D] truncate">
                    Auto-Layout-Checklist.fig
                  </span>
                </div>
                <span className="text-[10px] font-medium text-[#145523] bg-[#E3FCEF] border border-[#A5E6C3] px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  Verified Swap
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Composer Bar */}
          <div className="px-3 pb-3 pt-1 shrink-0">
            <div className="bg-white border border-[#E5E4DF] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#757D78]">Type a message...</span>
              <div className="w-6 h-6 rounded-lg bg-[#16302B] text-white flex items-center justify-center shrink-0">
                <Send className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
