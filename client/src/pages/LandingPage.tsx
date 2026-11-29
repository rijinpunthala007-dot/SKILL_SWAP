import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Search, Award, Plus } from 'lucide-react';
import { SkillSwapLogo } from '../components/SkillSwapLogo';
import { HeroWorkspacePreview } from '../components/HeroWorkspacePreview';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const DemoVideoModal = lazy(() =>
  import('../components/DemoVideoModal').then((m) => ({ default: m.DemoVideoModal }))
);

const SKILL_CATEGORIES = [
  'All',
  'Web & React',
  'Python & ML',
  'UI/UX & Figma',
  'SQL & DBMS',
  'Java & DSA',
  'Git & DevOps',
  'Video & Motion',
];

const COMPARISON_ROWS = [
  {
    feature: '1-on-1 help tailored to your syllabus & project',
    solo: 'Generic tutorials',
  },
  {
    feature: 'Built-in Jitsi video calls & real-time chat',
    solo: '—',
  },
  {
    feature: 'Quiz-verified classmates & mutual skill matching',
    solo: '—',
  },
  {
    feature: 'Direct swap requests without noisy feeds',
    solo: '—',
  },
];

const FAQ_ITEMS = [
  {
    question: 'What is SkillSwap?',
    answer:
      'SkillSwap is a campus peer-to-peer skill exchange platform. You list technical or creative tools you can teach alongside topics you want to learn, match with fellow students, and coordinate study sessions through built-in chat and Jitsi video rooms — without paid tiers.',
  },
  {
    question: 'How do skill verification quizzes work?',
    answer:
      'From your dashboard, you can launch a 5-question multiple-choice quiz on any skill you offer. Scoring 70% or higher adds a Verified badge beside that skill on your public profile and awards +50 XP toward the campus leaderboard.',
  },
  {
    question: 'How does peer matching rank classmates?',
    answer:
      'Discovery compares your offered skills and learning goals against classmates’ profiles — factoring in complementary overlap, related terms, and verified proficiency so the strongest mutual matches appear at the top.',
  },
  {
    question: 'Can we collaborate via chat and video inside the app?',
    answer:
      'Yes. Once a peer accepts your exchange request, a direct Socket.IO conversation opens automatically. Inside any thread you can exchange messages, share images or PDFs, launch quick live challenge quizzes, and start an embedded Jitsi video call.',
  },
];

export function LandingPage() {
  useDocumentTitle(
    'SkillSwap — Peer-to-Peer Campus Skill Exchange',
    'Exchange practical skills with classmates, one session at a time. Match with verified campus peers, pass quick skill checks, and collaborate via real-time chat and video.'
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const stepsReveal = useScrollReveal();
  const comparisonReveal = useScrollReveal();
  const footerCtaReveal = useScrollReveal();

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F4F0] text-[#4A544F] flex flex-col">
      {/* Sticky Glassmorphic Navbar */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#F5F4F0]/75 backdrop-blur-md border-b border-[#16302B]/10 shadow-[0_4px_20px_-4px_rgba(22,48,43,0.08)] py-2.5 sm:py-3'
            : 'bg-[#F5F4F0]/95 border-b border-transparent py-3.5 sm:py-4'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-2">
          <Link to="/" className="shrink-0" aria-label="SkillSwap Home">
            <SkillSwapLogo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A544F]">
            <a href="#how-it-works" className="hover:text-[#14231D] transition-colors duration-150">
              How it works
            </a>
            <a href="#comparison" className="hover:text-[#14231D] transition-colors duration-150">
              Why SkillSwap
            </a>
            <a href="#faq" className="hover:text-[#14231D] transition-colors duration-150">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              to="/login"
              className="text-sm font-medium text-[#1F2E28] hover:text-[#16302B] whitespace-nowrap transition-colors duration-150"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white text-sm px-3.5 sm:px-4 py-2 whitespace-nowrap"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <main>
      <section className="px-4 sm:px-6 pt-4 pb-10 sm:pb-12 bg-[#F5F4F0]">
        <div className="max-w-6xl mx-auto bg-[#3D5245] rounded-2xl border border-[#264D45]/40 relative overflow-hidden px-4 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-12 lg:px-12 lg:py-12">
          {/* Subtle architectural grid overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />

          <div className="relative grid lg:grid-cols-12 gap-8 items-end">
            {/* Left column */}
            <div className="lg:col-span-6 w-full max-w-full min-w-0 text-left lg:pb-4">
              <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.025em] leading-[1.1] text-white mb-5">
                Exchange practical skills with classmates,{' '}
                <span className="relative inline-block whitespace-nowrap">
                  one session
                  <svg
                    viewBox="0 0 180 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 w-full h-3 pointer-events-none"
                  >
                    <path
                      d="M3 8.5C48 3.5 128 3 177 8"
                      stroke="#D97736"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      pathLength={300}
                      className="animate-draw-underline"
                    />
                  </svg>
                </span>{' '}
                <span className="whitespace-nowrap">at a time.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#EBF2EF] leading-relaxed mb-8 max-w-xl">
                List what you already build with and what you want to pick up next. SkillSwap
                matches students with complementary skills, checks proficiency with quick skill
                quizzes, and handles chat and video calls in one place.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-semibold text-sm bg-white hover:bg-[#F5F4F0] text-[#14231D] shadow-sm active:scale-[0.985] transition-all duration-150 shrink-0"
                >
                  Start your first swap
                </Link>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    to="/login"
                    className="text-sm font-medium text-[#EBF2EF] hover:text-white transition-colors duration-150"
                  >
                    Already registered? Sign in
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F4F0]/90 hover:text-white transition-colors cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      aria-hidden="true"
                      className="w-3.5 h-3.5 fill-current shrink-0"
                    >
                      <path d="M4 2.75a.75.75 0 0 1 1.14-.64l8.5 5.25a.75.75 0 0 1 0 1.28l-8.5 5.25A.75.75 0 0 1 4 13.25V2.75Z" />
                    </svg>
                    <span>Watch 20s demo</span>
                  </button>
                </div>
              </div>

              <div className="mt-8 sm:mt-10 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left max-w-lg">
                <div>
                  <p className="text-sm font-semibold text-white">Mutual matching</p>
                  <p className="text-xs text-[#C2D6CE] mt-0.5 sm:mt-1">
                    Matches offered vs. wanted tags
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Timed verification</p>
                  <p className="text-xs text-[#C2D6CE] mt-0.5 sm:mt-1">
                    5-question skill check quizzes
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Direct calls</p>
                  <p className="text-xs text-[#C2D6CE] mt-0.5 sm:mt-1">
                    Real-time chat and Jitsi rooms
                  </p>
                </div>
              </div>
            </div>

            {/* Right column: Stripe/Raycast-style cropped workspace preview */}
            <div className="lg:col-span-6 w-full max-w-full min-w-0">
              <div className="relative max-h-[260px] sm:max-h-[320px] lg:max-h-none rounded-t-xl lg:rounded-t-none lg:rounded-tl-2xl -mb-10 sm:-mb-12 lg:-mr-16 lg:-mb-12 lg:translate-y-4 border-t border-x lg:border-r-0 lg:border-l border-white/15 shadow-[0_-16px_48px_rgba(0,0,0,0.28)] overflow-hidden animate-[heroCardEnter_450ms_cubic-bezier(0.16,1,0.3,1)_both]">
                <HeroWorkspacePreview />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#16302B]/30 to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Use-Case Goal Cards + Interactive Skill Category Pill Bar */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 bg-white border-t border-[#E5E4DF]">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Goal Card 1 */}
            <div className="group bg-[#F5F4F0] rounded-2xl p-6 border border-[#E5E4DF] flex flex-col justify-between transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#16302B]/30 hover:shadow-[0_12px_28px_-8px_rgba(20,35,29,0.08)] active:scale-[0.985] active:border-[#3D5245]/40 cursor-pointer">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#14231D] mb-2">
                  Get unstuck on lab practicals
                </h2>
                <p className="text-sm text-[#4A544F] leading-relaxed mb-5">
                  Debug React, SQL, or Python assignments with seniors and classmates who already
                  aced the lab.
                </p>
              </div>
              <div className="space-y-4">
                <div className="bg-white border border-[#E5E4DF] rounded-xl p-3 text-xs flex items-center justify-between transition-colors duration-200 group-hover:border-[#16302B]/20">
                  <span className="text-[#757D78]">Next session</span>
                  <span className="font-mono font-medium text-[#14231D]">Today, 4:30 PM</span>
                </div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#E5E4DF] text-[#14231D] transition-colors duration-200 group-hover:bg-[#16302B] group-hover:text-white group-hover:border-[#16302B]"
                >
                  Find a peer{' '}
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>

            {/* Goal Card 2 */}
            <div className="group bg-[#EBF2EF] rounded-2xl p-6 border border-[#E5E4DF] flex flex-col justify-between transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#16302B]/30 hover:shadow-[0_12px_28px_-8px_rgba(20,35,29,0.08)] active:scale-[0.985] active:border-[#3D5245]/40 cursor-pointer">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#14231D] mb-2">
                  Build real portfolio projects
                </h2>
                <p className="text-sm text-[#4A544F] leading-relaxed mb-5">
                  Trade UI/UX design, backend APIs, or Git workflows to ship stronger semester
                  projects.
                </p>
              </div>
              <div className="space-y-4">
                <div className="bg-white border border-[#E5E4DF] rounded-xl p-3 text-xs flex items-center justify-between transition-colors duration-200 group-hover:border-[#16302B]/20">
                  <span className="text-[#757D78]">Mutual match</span>
                  <span className="font-mono font-medium text-[#16302B]">Figma ↔ React</span>
                </div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#E5E4DF] text-[#14231D] transition-colors duration-200 group-hover:bg-[#16302B] group-hover:text-white group-hover:border-[#16302B]"
                >
                  Explore swaps{' '}
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>

            {/* Goal Card 3 */}
            <div className="group bg-[#F9F6F0] rounded-2xl p-6 border border-[#E5E4DF] flex flex-col justify-between transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#16302B]/30 hover:shadow-[0_12px_28px_-8px_rgba(20,35,29,0.08)] active:scale-[0.985] active:border-[#3D5245]/40 cursor-pointer">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#14231D] mb-2">
                  Verify & showcase your stack
                </h2>
                <p className="text-sm text-[#4A544F] leading-relaxed mb-5">
                  Pass 5-question timed quizzes to earn verified skill badges on your campus
                  profile.
                </p>
              </div>
              <div className="space-y-4">
                <div className="bg-white border border-[#E5E4DF] rounded-xl p-3 text-xs flex items-center justify-between transition-colors duration-200 group-hover:border-[#16302B]/20">
                  <span className="badge bg-[#E3FCEF] text-[#145523] border border-[#A5E6C3]">
                    Verified
                  </span>
                  <span className="font-mono font-medium text-[#14231D]">TypeScript (4/5)</span>
                </div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#E5E4DF] text-[#14231D] transition-colors duration-200 group-hover:bg-[#16302B] group-hover:text-white group-hover:border-[#16302B]"
                >
                  Take a quiz{' '}
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Interactive Skill Category Pill Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {SKILL_CATEGORIES.map((category) => (
              <Link
                key={category}
                to="/discover"
                className="px-4 py-2 rounded-full text-sm border border-[#E5E4DF] bg-white text-[#1F2E28] hover:border-[#16302B] hover:bg-[#EBF2EF] active:scale-[0.985] active:border-[#3D5245]/40 transition-all duration-150"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How an exchange works — 3 Warm Stone Bento Cards + Centered CTA */}
      <section id="how-it-works" className="py-10 sm:py-16 px-4 sm:px-6 bg-white border-t border-[#E5E4DF]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 sm:mb-10 max-w-2xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#14231D]">
              How an exchange works
            </h2>
            <p className="text-[#4A544F] mt-2 text-base">
              Three straightforward stages from profile setup to a verified skill badge.
            </p>
          </div>

          <div ref={stepsReveal.ref} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className={`group bg-[#F5F4F0] border border-[#E5E4DF] rounded-2xl p-6 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#16302B]/30 hover:shadow-card-hover active:scale-[0.985] active:border-[#3D5245]/40 cursor-pointer ${
                stepsReveal.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="font-mono text-xs font-semibold text-[#16302B]">Step 01</p>
                  <ArrowUpRight className="w-4 h-4 text-[#757D78] transition-all duration-200 group-hover:text-[#16302B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#14231D] mb-2">
                  Add offered and wanted skills
                </h3>
                <p className="text-sm text-[#4A544F] leading-relaxed sm:mb-6">
                  List tools, languages, or coursework you can walk peers through, alongside topics
                  you want help learning.
                </p>
              </div>
              <div className="hidden sm:block bg-white border border-[#E5E4DF] rounded-xl p-3.5 text-xs space-y-2 transition-colors duration-200 group-hover:border-[#16302B]/20">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[#757D78]">Offers</span>
                  <span className="font-mono text-[#1F2E28]">React, SQL, Git</span>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[#757D78]">Wants</span>
                  <span className="font-mono text-[#1F2E28]">Python, Figma</span>
                </div>
              </div>
            </div>

            <div
              style={{ transitionDelay: stepsReveal.isVisible ? '75ms' : '0ms' }}
              className={`group bg-[#F5F4F0] border border-[#E5E4DF] rounded-2xl p-6 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#16302B]/30 hover:shadow-card-hover active:scale-[0.985] active:border-[#3D5245]/40 cursor-pointer ${
                stepsReveal.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="font-mono text-xs font-semibold text-[#16302B]">Step 02</p>
                  <ArrowUpRight className="w-4 h-4 text-[#757D78] transition-all duration-200 group-hover:text-[#16302B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#14231D] mb-2">
                  Match with overlapping peers
                </h3>
                <p className="text-sm text-[#4A544F] leading-relaxed sm:mb-6">
                  Discovery ranks classmates whose strengths line up with your learning goals, even
                  across related terms.
                </p>
              </div>
              <div className="hidden sm:flex bg-white border border-[#E5E4DF] rounded-xl p-3.5 text-xs items-center justify-between flex-wrap gap-2 transition-colors duration-200 group-hover:border-[#16302B]/20">
                <span className="inline-flex items-center gap-1.5 text-[#1F2E28] font-medium">
                  <Search className="w-3.5 h-3.5 text-[#16302B]" />
                  JS / React overlap
                </span>
                <span className="badge bg-[#E3FCEF] text-[#145523] border border-[#A5E6C3]">
                  Mutual pair
                </span>
              </div>
            </div>

            <div
              style={{ transitionDelay: stepsReveal.isVisible ? '75ms' : '0ms' }}
              className={`group bg-[#F5F4F0] border border-[#E5E4DF] rounded-2xl p-6 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#16302B]/30 hover:shadow-card-hover active:scale-[0.985] active:border-[#3D5245]/40 cursor-pointer ${
                stepsReveal.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="font-mono text-xs font-semibold text-[#16302B]">Step 03</p>
                  <ArrowUpRight className="w-4 h-4 text-[#757D78] transition-all duration-200 group-hover:text-[#16302B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#14231D] mb-2">
                  Chat, verify, and trade sessions
                </h3>
                <p className="text-sm text-[#4A544F] leading-relaxed sm:mb-6">
                  Accept a request to open direct messaging and video sessions, and take 5-question
                  quizzes to earn verified badges.
                </p>
              </div>
              <div className="hidden sm:flex bg-white border border-[#E5E4DF] rounded-xl p-3.5 text-xs items-center justify-between flex-wrap gap-2 transition-colors duration-200 group-hover:border-[#16302B]/20">
                <span className="inline-flex items-center gap-1.5 text-[#1F2E28] font-medium">
                  <Award className="w-3.5 h-3.5 text-[#28A745]" />
                  Quiz score 4/5
                </span>
                <span className="font-mono text-[#1E7E34] font-medium">+50 XP</span>
              </div>
            </div>
          </div>

          {/* Centered CTA underneath 3-step cards */}
          <div className="mt-10 text-center">
            <Link
              to="/register"
              className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white px-6 py-3 text-sm inline-flex items-center gap-2 rounded-full font-medium"
            >
              Start your first swap <ArrowUpRight className="w-4 h-4" />
            </Link>
            <p className="text-xs text-[#757D78] mt-3">Free for campus students · ~2 min setup</p>
          </div>
        </div>
      </section>

      {/* ADPList-Style Sage Comparison Section */}
      <section id="comparison" className="py-10 sm:py-16 px-4 sm:px-6 bg-[#F5F4F0] border-t border-[#E5E4DF]">
        <div className="max-w-6xl mx-auto bg-[#3D5245] rounded-3xl border border-[#264D45]/40 px-5 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-16 text-white">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <h2 className="font-heading text-2xl sm:text-4xl font-bold tracking-[-0.02em] text-white">
              Less figuring it out alone. More moving forward, together.
            </h2>
            <p className="text-[#EBF2EF] text-sm sm:text-base mt-3 leading-relaxed">
              Video tutorials give you syntax. A classmate helps you apply it to your project.
            </p>
          </div>

          {/* Mobile Compact Editorial Comparison (< sm) */}
          <div ref={comparisonReveal.ref} className="sm:hidden max-w-md mx-auto">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/20 text-[11px] font-semibold uppercase tracking-wider text-[#C2D6CE]">
              <span>Feature</span>
              <span>SkillSwap</span>
            </div>
            <div>
              {COMPARISON_ROWS.map((row, idx) => (
                <div
                  key={row.feature}
                  style={{ transitionDelay: comparisonReveal.isVisible ? `${idx * 75}ms` : '0ms' }}
                  className={`flex items-center justify-between gap-3 py-3 border-b border-white/15 transition-all duration-500 ease-out ${
                    comparisonReveal.isVisible
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-4'
                  }`}
                >
                  <span className="text-sm font-medium text-white leading-snug">
                    {row.feature}
                  </span>
                  <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm bg-white hover:bg-[#F5F4F0] active:scale-[0.985] text-[#14231D] shadow-sm transition-all duration-150 w-full"
              >
                Get matched with a peer <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Desktop 3-Column Comparison Table (sm+) */}
          <div className="hidden sm:block max-w-5xl mx-auto">
            {/* Desktop Header */}
            <div className="hidden md:grid md:grid-cols-12 items-stretch">
              <div className="md:col-span-5 px-5 py-5 flex items-end border-b border-white/15">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#C2D6CE]">
                  What you get
                </span>
              </div>
              <div className="md:col-span-4 px-6 py-5 bg-white/10 rounded-t-2xl border-t border-x border-white/15">
                <p className="font-heading text-lg font-bold text-white">SkillSwap</p>
                <p className="text-xs text-[#C2D6CE] mt-0.5">Peer-to-peer exchange</p>
              </div>
              <div className="md:col-span-3 px-5 py-5 flex flex-col justify-end border-b border-white/15">
                <p className="font-heading text-sm font-semibold text-white">
                  Studying on your own
                </p>
                <p className="text-xs text-[#C2D6CE] mt-0.5">Random videos &amp; group chats</p>
              </div>
            </div>

            {/* Rows */}
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.feature}
                className="grid grid-cols-1 md:grid-cols-12 items-stretch border-b border-white/15 md:border-b-0"
              >
                <div className="md:col-span-5 px-5 py-4 flex items-center text-sm font-medium text-white md:border-b md:border-white/15">
                  {row.feature}
                </div>

                <div className="md:col-span-4 px-6 py-4 bg-white/10 border-x border-white/15 flex items-center justify-between md:justify-center border-b md:border-b-white/15">
                  <span className="text-xs text-[#C2D6CE] md:hidden">SkillSwap</span>
                  <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </span>
                </div>

                <div className="md:col-span-3 px-5 py-4 flex items-center justify-between md:justify-start text-sm text-[#C2D6CE] md:border-b md:border-white/15">
                  <span className="text-xs text-[#C2D6CE] md:hidden">Studying on your own</span>
                  <span>{row.solo}</span>
                </div>
              </div>
            ))}

            {/* Highlighted Column Footer CTA */}
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="hidden md:block md:col-span-5" />
              <div className="md:col-span-4 px-6 py-6 bg-white/10 rounded-b-2xl border-b border-x border-white/15 flex justify-center">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm bg-white hover:bg-[#F5F4F0] text-[#14231D] shadow-sm transition-all duration-150 w-full sm:w-auto"
                >
                  Get matched with a peer <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="hidden md:block md:col-span-3" />
            </div>
          </div>
        </div>
      </section>

      {/* Hairline FAQ Accordion */}
      <section id="faq" className="py-12 sm:py-20 px-4 sm:px-6 bg-white border-t border-[#E5E4DF]">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#14231D] text-center mb-10">
            Frequently asked questions.
          </h2>

          <div className="divide-y divide-[#E5E4DF] border-y border-[#E5E4DF]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left active:scale-[0.99] transition-transform duration-150"
                  >
                    <span className="font-heading text-base font-semibold text-[#14231D]">
                      {item.question}
                    </span>
                    <span className="w-7 h-7 rounded-full border border-[#E5E4DF] flex items-center justify-center text-[#1F2E28] shrink-0">
                      <Plus
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-sm text-[#4A544F] leading-relaxed pr-8">{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </main>

      {/* Expanded Espresso-Plum Editorial Footer */}
      <footer className="mt-auto bg-[#361D23] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
          {/* Top CTA Row */}
          <div
            ref={footerCtaReveal.ref}
            className={`flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-12 border-b border-white/15 transition-all duration-500 ease-out ${
              footerCtaReveal.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
                Set up your skill profile in two minutes
              </h2>
              <p className="text-sm text-[#E5E4DF] max-w-lg leading-relaxed">
                Create your student account, list the skills you teach and want to learn, and browse
                matching classmates immediately.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[#F5F4F0] text-[#16302B] hover:bg-white active:scale-[0.985] transition-all duration-150 shrink-0"
            >
              Create account <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 4-Column Directory */}
          <div className="py-12 border-b border-white/15">
            <h3 className="font-heading text-lg font-semibold text-white mb-6">
              Find guidance for what&apos;s next.
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/50 mb-3">
                  By skill
                </p>
                <ul className="space-y-2.5">
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      React &amp; TypeScript
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Python &amp; ML
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      UI/UX &amp; Figma
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      SQL &amp; DBMS
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/50 mb-3">
                  By focus area
                </p>
                <ul className="space-y-2.5">
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Lab practicals
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Portfolio projects
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Java &amp; DSA
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Git &amp; DevOps
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/50 mb-3">
                  Platform tools
                </p>
                <ul className="space-y-2.5">
                  <li>
                    <Link
                      to="/discover"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Peer discovery
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Skill verification quizzes
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Real-time chat &amp; Jitsi
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Campus leaderboard
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/50 mb-3">
                  Get started
                </p>
                <ul className="space-y-2.5">
                  <li>
                    <Link
                      to="/register"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Create account
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <a
                      href="#how-it-works"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#faq"
                      className="text-white/75 hover:text-white text-sm transition-colors duration-150"
                    >
                      Frequently asked questions
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Link Row */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <SkillSwapLogo variant="light" size="sm" />

            <nav className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#D0CFC8]">
              <a href="#how-it-works" className="hover:text-white transition-colors duration-150">
                How it works
              </a>
              <a href="#comparison" className="hover:text-white transition-colors duration-150">
                Why SkillSwap
              </a>
              <a href="#faq" className="hover:text-white transition-colors duration-150">
                FAQ
              </a>
              <Link to="/login" className="hover:text-white transition-colors duration-150">
                Log in
              </Link>
              <Link to="/register" className="hover:text-white transition-colors duration-150">
                Sign up
              </Link>
            </nav>

            <p className="text-xs text-[#D0CFC8] text-center sm:text-right">
              © {new Date().getFullYear()} SkillSwap · Designed &amp; developed by{' '}
              <a
                href="https://github.com/rijinpunthala007-dot"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline underline-offset-4 decoration-[#D97736] hover:text-[#F5F4F0] transition-colors duration-150"
              >
                RJ
              </a>
            </p>
          </div>
        </div>

        {/* Oversized low-opacity editorial watermark */}
        <div
          aria-hidden="true"
          className="select-none pointer-events-none text-center font-heading font-bold tracking-[-0.03em] leading-[0.9] text-white/[0.04] text-[clamp(1.9rem,9vw,9.5rem)] px-3 pb-2 whitespace-nowrap overflow-hidden"
        >
          Peers grow together
        </div>
      </footer>

      {demoOpen && (
        <Suspense fallback={null}>
          <DemoVideoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
