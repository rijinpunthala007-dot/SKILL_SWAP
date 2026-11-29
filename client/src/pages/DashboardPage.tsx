import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Bell,
  ArrowRight,
  ArrowLeftRight,
  Award,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import { requestsApi, conversationsApi, usersApi } from '../services/api.service';
import { useAuthStore } from '../store/authStore';
import { UserCardSkeleton, ConversationSkeleton } from '../components/ui/Skeletons';
import { UserCard } from '../components/profile/UserCard';
import { formatDistanceToNow } from 'date-fns';
import { QuizModal } from '../components/quiz/QuizModal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function DashboardPage() {
  useDocumentTitle('Dashboard — SkillSwap');
  const user = useAuthStore((s) => s.user);
  const [selectedQuizSkill, setSelectedQuizSkill] = useState<string | null>(null);

  const { data: profileData } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: () => usersApi.getMe(),
  });
  const fullProfile = profileData?.data?.data;

  const { data: incomingData, isLoading: loadingRequests } = useQuery({
    queryKey: ['requests', 'incoming'],
    queryFn: () => requestsApi.getIncoming(),
  });

  const { data: conversationsData, isLoading: loadingConvs } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => conversationsApi.getAll(),
  });

  const { data: matchesData, isLoading: loadingMatches } = useQuery({
    queryKey: ['matches'],
    queryFn: () => usersApi.getMatches(),
  });

  const pendingRequests = incomingData?.data?.data?.filter((r) => r.status === 'pending') ?? [];
  const conversations = conversationsData?.data?.data ?? [];
  const topMatches = matchesData?.data?.data?.slice(0, 3) ?? [];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500">
            Dashboard
          </h1>
          <p className="text-neutral-300 text-sm mt-1">
            Requests, conversations, and skill verifications for{' '}
            <span className="font-medium text-neutral-400">{user?.name}</span>.
          </p>
        </div>
        <Link
          to="/discover"
          className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white text-sm self-start sm:self-auto"
        >
          Find peers <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Pending requests',
            value: String(pendingRequests.length),
            detail: pendingRequests.length === 1 ? 'Needs review' : 'Awaiting response',
            accent: pendingRequests.length > 0 ? 'text-warning-400' : 'text-neutral-200',
            Icon: Bell,
          },
          {
            label: 'Active chats',
            value: String(conversations.length),
            detail: 'Open threads',
            accent: 'text-[#16302B]',
            Icon: MessageSquare,
          },
          {
            label: 'Points earned',
            value: String(fullProfile?.points ?? 0),
            detail: 'Total XP',
            accent: 'text-success-400',
            Icon: Award,
          },
          {
            label: 'Current streak',
            value: `${fullProfile?.streakCount ?? 0}d`,
            detail: 'Consecutive active days',
            accent: 'text-neutral-300',
            Icon: Flame,
          },
        ].map(({ label, value, detail, accent, Icon }) => (
          <div key={label} className="glass-card p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-[#757D78]">{label}</p>
              <div className="w-8 h-8 rounded-xl bg-[#F5F4F0] border border-[#E5E4DF] flex items-center justify-center text-[#16302B] flex-shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="font-mono tabular-nums text-2xl font-bold text-[#14231D] mt-1">
              {value}
            </p>
            <p className={`text-xs font-medium mt-1 ${accent}`}>{detail}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pending Requests */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-semibold text-neutral-500 flex items-center gap-2">
              <Bell className="w-4 h-4 text-warning-400" />
              Pending requests
              <span className="bg-[#EAE9E4] text-[#4A544F] text-xs font-mono tabular-nums px-2 py-0.5 rounded-full">
                {pendingRequests.length}
              </span>
            </h2>
            <Link
              to="/requests"
              className="text-sm font-medium text-[#16302B] hover:text-[#264D45] flex items-center gap-1 transition-colors duration-150"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loadingRequests ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <UserCardSkeleton key={i} />
              ))}
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <Bell className="w-8 h-8 text-neutral-100 mx-auto mb-3" />
              <p className="text-neutral-400 text-sm font-medium">No pending requests</p>
              <Link
                to="/discover"
                className="text-[#16302B] hover:text-[#264D45] text-sm font-medium hover:underline mt-2 inline-block"
              >
                Browse peers
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.slice(0, 3).map((req) => (
                <div
                  key={req._id}
                  className="glass-card p-4 hover:border-warning-200 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    {req.fromUser.avatar ? (
                      <img
                        src={req.fromUser.avatar}
                        alt={req.fromUser.name}
                        loading="lazy"
                        decoding="async"
                        className="w-10 h-10 avatar"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#16302B] text-white flex items-center justify-center font-bold text-sm">
                        {req.fromUser.name[0]}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-500 text-sm truncate">
                        {req.fromUser.name}
                      </p>
                      <p className="text-xs text-neutral-300 truncate">
                        Requested skill:{' '}
                        <span className="text-[#16302B] font-medium">{req.matchedSkill}</span>
                      </p>
                    </div>
                    <Link
                      to="/requests"
                      className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white text-xs px-4 py-1.5 shrink-0"
                    >
                      Respond
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Conversations */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-semibold text-neutral-500 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#16302B]" />
              Recent chats
              <span className="bg-[#EAE9E4] text-[#4A544F] text-xs font-mono tabular-nums px-2 py-0.5 rounded-full">
                {conversations.length}
              </span>
            </h2>
            <Link
              to="/chats"
              className="text-sm font-medium text-[#16302B] hover:text-[#264D45] flex items-center gap-1 transition-colors duration-150"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loadingConvs ? (
            <ConversationSkeleton />
          ) : conversations.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <MessageSquare className="w-8 h-8 text-neutral-100 mx-auto mb-3" />
              <p className="text-neutral-400 text-sm font-medium">No conversations yet</p>
              <p className="text-neutral-200 text-xs mt-1">
                Accept a request to open a chat thread
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {conversations.slice(0, 4).map((conv) => {
                const other = conv.participants.find((p) => {
                  const pId = p._id || (p as unknown as { id?: string }).id;
                  const myId = user?.id || (user as unknown as { _id?: string })?._id;
                  return String(pId) !== String(myId);
                });
                return (
                  <Link
                    key={conv._id}
                    to={`/chats/${conv._id}`}
                    className="glass-card p-4 flex items-center gap-3 hover:border-[#8FB3A6] transition-colors duration-150"
                  >
                    {other?.avatar ? (
                      <img
                        src={other.avatar}
                        alt={other.name}
                        loading="lazy"
                        decoding="async"
                        className="w-10 h-10 avatar flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#16302B] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {other?.name?.[0]}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-neutral-500 text-sm truncate">
                          {other?.name}
                        </p>
                        {conv.lastMessageAt && (
                          <p className="text-xs text-neutral-200 shrink-0">
                            {formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: true })}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-neutral-300 truncate">
                        {conv.lastMessage ?? 'No messages yet'}
                      </p>
                    </div>
                    {(conv.unreadCount ?? 0) > 0 && (
                      <span className="px-2 min-w-[20px] h-5 rounded-full font-mono tabular-nums bg-[#16302B] text-white text-xs flex items-center justify-center font-semibold flex-shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Top Matches */}
      {(loadingMatches || topMatches.length > 0) && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-semibold text-neutral-500 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#16302B]" />
              Recommended matches
            </h2>
            <Link
              to="/discover"
              className="text-sm font-medium text-[#16302B] hover:text-[#264D45] flex items-center gap-1 transition-colors duration-150"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loadingMatches ? (
            <div className="grid md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <UserCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {topMatches.map((scored) => (
                <UserCard key={scored.user._id} scoredUser={scored} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Skill Verification Quizzes */}
      {fullProfile && fullProfile.skillsOffered.length > 0 && (
        <section className="mt-8">
          <h2 className="font-heading text-lg font-semibold text-neutral-500 flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-success-300" />
            Skill verification
          </h2>
          <div className="glass-card p-6">
            <p className="text-neutral-300 text-sm mb-4">
              Pass a 5-question quiz on any offered skill to mark it verified on your profile and
              earn +50 XP.
            </p>
            <div className="space-y-2.5">
              {fullProfile.skillsOffered.map((skill) => {
                const isVerified = fullProfile.verifiedSkills?.some(
                  (vs) => vs.skillName.toLowerCase() === skill.skillName.toLowerCase()
                );
                return (
                  <div
                    key={skill.skillName}
                    className="p-4 rounded-xl bg-[#F5F4F0] border border-[#E5E4DF] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#14231D] text-sm truncate">
                        {skill.skillName}
                      </p>
                      <p className="text-xs text-[#757D78] mt-0.5">{skill.proficiency}</p>
                    </div>
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1.5 bg-[#E3FCEF] text-[#145523] border border-[#A5E6C3] text-xs font-medium px-3 py-1 rounded-full shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedQuizSkill(skill.skillName)}
                        className="bg-[#16302B] hover:bg-[#0F221E] text-white text-xs font-medium px-4 py-1.5 rounded-full transition-colors duration-150 shrink-0"
                      >
                        Start quiz (+50 XP)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Quiz Modal */}
      {selectedQuizSkill && (
        <QuizModal
          skillName={selectedQuizSkill}
          isOpen={!!selectedQuizSkill}
          onClose={() => setSelectedQuizSkill(null)}
        />
      )}
    </div>
  );
}
