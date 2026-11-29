import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, requestsApi, endorsementsApi } from '../services/api.service';
import { ProfileSkeleton } from '../components/ui/Skeletons';
import { ArrowLeft, CheckCircle2, ThumbsUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProfileBanner } from '../components/profile/ProfileBanner';

const SAGE_BADGE = 'badge bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE]';

const PROFICIENCY_COLOR: Record<string, string> = {
  Advanced: 'badge-success',
  Intermediate: SAGE_BADGE,
  Beginner: 'badge-warning',
};

const PRIORITY_COLOR: Record<string, string> = {
  High: 'badge-error',
  Medium: 'badge-warning',
  Low: SAGE_BADGE,
};

export function PublicProfilePage() {
  useDocumentTitle('Student Profile — SkillSwap');
  const { userId } = useParams<{ userId: string }>();
  const authUser = useAuthStore((s) => s.user);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => usersApi.getUserById(userId!),
    enabled: !!userId,
  });

  const requestMutation = useMutation({
    mutationFn: (skill: string) =>
      requestsApi.send({ toUserId: userId!, matchedSkill: skill }),
    onSuccess: () => {
      toast.success('Exchange request sent');
      qc.invalidateQueries({ queryKey: ['requests', 'outgoing'] });
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'Failed';
      toast.error(msg);
    },
  });

  const endorseMutation = useMutation({
    mutationFn: (skillName: string) => endorsementsApi.endorse(userId!, skillName),
    onSuccess: (res) => {
      const result = res.data.data;
      if (result.verified) {
        toast.success('Skill endorsed. User is now verified for this skill.');
      } else {
        toast.success(`Skill endorsed (${result.totalEndorsements}/3 endorsements)`);
      }
      qc.invalidateQueries({ queryKey: ['profile', userId] });
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'Failed to endorse';
      toast.error(msg);
    },
  });

  if (isLoading) return <ProfileSkeleton />;

  const profile = data?.data?.data;
  if (!profile) return null;

  const isOwnProfile = authUser?.id === userId;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <Link
        to={-1 as unknown as string}
        className="flex items-center gap-2 text-neutral-300 hover:text-neutral-500 mb-6 text-sm font-medium transition-colors duration-150"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      {/* Profile header */}
      <div className="glass-card overflow-hidden mb-6">
        <ProfileBanner />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div className="relative z-10 -mt-12 flex-shrink-0">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  loading="lazy"
                  decoding="async"
                  className="w-24 h-24 avatar ring-4 ring-white bg-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#16302B] flex items-center justify-center text-3xl font-bold text-white ring-4 ring-white">
                  {profile.name[0]?.toUpperCase()}
                </div>
              )}
            </div>

            <div className="w-full flex-1 min-w-0 sm:pt-3">
              <h1 className="font-heading text-2xl font-bold text-neutral-500">{profile.name}</h1>
              {profile.bio && (
                <p className="text-neutral-300 mt-2 text-sm leading-relaxed">{profile.bio}</p>
              )}

              {!isOwnProfile && (
                <div className="flex justify-center sm:justify-start gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const skill = profile.skillsOffered[0]?.skillName ?? 'General';
                      requestMutation.mutate(skill);
                    }}
                    disabled={requestMutation.isPending}
                    className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white text-sm w-full sm:w-auto"
                    id="send-request-btn"
                  >
                    {requestMutation.isPending ? 'Sending...' : 'Request exchange'}
                  </button>
                </div>
              )}
              {isOwnProfile && (
                <div className="flex justify-center sm:justify-start">
                  <Link
                    to="/profile"
                    className="btn-secondary text-sm mt-4 inline-flex w-full sm:w-auto justify-center"
                  >
                    Edit profile
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Skills Offered */}
      {profile.skillsOffered.length > 0 && (
        <div className="glass-card p-6 mb-4">
          <h2 className="font-heading text-lg font-semibold text-neutral-500 mb-4">
            Skills offered
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.skillsOffered.map((skill) => {
              const isVerified = profile.verifiedSkills?.some(
                (vs) => vs.skillName.toLowerCase() === skill.skillName.toLowerCase()
              );
              return (
                <span
                  key={skill.skillName}
                  className={`${PROFICIENCY_COLOR[skill.proficiency] ?? 'badge-brand'} text-sm px-3.5 py-1.5 flex items-center gap-1.5`}
                >
                  {isVerified && (
                    <span title="Verified Skill">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success-400" />
                    </span>
                  )}
                  {skill.skillName}
                  <span className="opacity-75">· {skill.proficiency}</span>
                  {!isOwnProfile && (
                    <button
                      type="button"
                      onClick={() => endorseMutation.mutate(skill.skillName)}
                      disabled={endorseMutation.isPending}
                      className="ml-1 text-neutral-300 hover:text-[#16302B] transition-colors duration-150"
                      title="Endorse this skill"
                      aria-label={`Endorse ${skill.skillName}`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Skills Wanted */}
      {profile.skillsWanted.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-heading text-lg font-semibold text-neutral-500 mb-4">
            Skills wanted
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.skillsWanted.map((skill) => (
              <span
                key={skill.skillName}
                className={`${PRIORITY_COLOR[skill.priority] ?? 'badge-brand'} text-sm px-3.5 py-1.5`}
              >
                {skill.skillName}
                <span className="ml-1.5 opacity-75">· {skill.priority} priority</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
