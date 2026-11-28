import { Link } from 'react-router-dom';
import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import type { ScoredUser } from '../../types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requestsApi } from '../../services/api.service';
import { toast } from 'react-hot-toast';

const STONE_BADGE = 'badge bg-[#F5F4F0] text-[#1F2E28] border border-[#E5E4DF]';

const PROFICIENCY_COLOR: Record<string, string> = {
  Advanced: 'badge-success',
  Intermediate: STONE_BADGE,
  Beginner: 'badge-warning',
};

const PRIORITY_COLOR: Record<string, string> = {
  High: 'badge-error',
  Medium: 'badge-warning',
  Low: STONE_BADGE,
};

interface UserCardProps {
  scoredUser: ScoredUser;
  showMatchScore?: boolean;
}

export function UserCard({ scoredUser, showMatchScore = true }: UserCardProps) {
  const { user, matchScore, matchReasons } = scoredUser;
  const qc = useQueryClient();

  const requestMutation = useMutation({
    mutationFn: (skill: string) =>
      requestsApi.send({ toUserId: user._id, matchedSkill: skill }),
    onSuccess: () => {
      toast.success('Exchange request sent');
      qc.invalidateQueries({ queryKey: ['requests', 'outgoing'] });
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'Failed to send request';
      toast.error(msg);
    },
  });

  const handleSendRequest = () => {
    const firstMatchedSkill =
      user.skillsOffered[0]?.skillName ?? user.skillsWanted[0]?.skillName ?? 'General';
    requestMutation.mutate(firstMatchedSkill);
  };

  const isRequested = requestMutation.isSuccess;
  const hasVerified = (user.verifiedSkills?.length ?? 0) > 0;

  return (
    <div className="bg-white border border-neutral-75 rounded-2xl p-5 hover:border-[#8FB3A6] active:scale-[0.985] active:border-[#3D5245]/40 transition-all duration-150 shadow-card flex flex-col justify-between">
      <div>
        {/* Avatar Header */}
        <div className="flex items-start gap-3.5">
          <Link to={`/profile/${user._id}`} className="flex-shrink-0">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                loading="lazy"
                decoding="async"
                className="w-12 h-12 avatar"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#16302B] flex items-center justify-center text-base font-bold text-white border border-neutral-75">
                {user.name[0]?.toUpperCase()}
              </div>
            )}
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <Link
                to={`/profile/${user._id}`}
                className="font-heading font-semibold text-neutral-500 hover:text-[#16302B] transition-colors duration-150 truncate"
              >
                {user.name}
              </Link>
              <div className="flex items-center gap-1.5 flex-wrap">
                {hasVerified && (
                  <span className="badge-success flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-success-400" />
                    Verified
                  </span>
                )}
                {showMatchScore && matchScore > 0 && (
                  <span
                    className={`badge font-mono tabular-nums ${
                      matchScore >= 70
                        ? 'bg-[#E3FCEF] text-[#145523] border border-[#A5E6C3]'
                        : matchScore >= 40
                          ? 'bg-[#FFFAE6] text-[#664400] border border-[#FFE58F]'
                          : 'bg-[#F5F4F0] text-[#4A544F] border border-[#E5E4DF]'
                    }`}
                  >
                    {matchScore.toFixed(0)}% match
                  </span>
                )}
              </div>
            </div>

            {user.bio && (
              <p className="text-sm text-neutral-300 mt-1 line-clamp-2 leading-relaxed">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {/* Soft Stone Inner Skills Container */}
        {(user.skillsOffered.length > 0 || user.skillsWanted.length > 0) && (
          <div className="mt-4 p-3.5 rounded-xl bg-neutral-50 border border-neutral-75 space-y-3">
            {user.skillsOffered.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#757D78] mb-1.5">
                  Offers
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {user.skillsOffered.slice(0, 4).map((s) => {
                    const isVerified = user.verifiedSkills?.some(
                      (vs) => vs.skillName.toLowerCase() === s.skillName.toLowerCase()
                    );
                    return (
                      <span
                        key={s.skillName}
                        className={`${PROFICIENCY_COLOR[s.proficiency] ?? STONE_BADGE} flex items-center gap-1`}
                      >
                        {isVerified && (
                          <span title="Verified Skill">
                            <CheckCircle2 className="w-3 h-3 text-success-400" />
                          </span>
                        )}
                        {s.skillName}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {user.skillsOffered.length > 0 && user.skillsWanted.length > 0 && (
              <div className="border-t border-neutral-75" />
            )}

            {user.skillsWanted.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#757D78] mb-1.5">
                  Wants to learn
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {user.skillsWanted.slice(0, 4).map((s) => (
                    <span
                      key={s.skillName}
                      className={PRIORITY_COLOR[s.priority] ?? STONE_BADGE}
                    >
                      {s.skillName}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Match reason */}
        {matchReasons.length > 0 && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#16302B] px-1">
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
            <p className="line-clamp-1 font-medium">{matchReasons[0]}</p>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2.5 mt-4 pt-4 border-t border-neutral-75">
        <button
          type="button"
          onClick={handleSendRequest}
          disabled={requestMutation.isPending || isRequested}
          className={`btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white text-xs px-4 py-2 rounded-full flex-1 ${
            isRequested ? 'opacity-60 cursor-not-allowed' : ''
          }`}
        >
          {requestMutation.isPending
            ? 'Sending...'
            : isRequested
              ? 'Request sent'
              : 'Request exchange'}
        </button>
        <Link to={`/profile/${user._id}`} className="btn-secondary text-xs px-4 py-2 rounded-full">
          View profile
        </Link>
      </div>
    </div>
  );
}
