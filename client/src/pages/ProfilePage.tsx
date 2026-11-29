import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Plus, X, Save, User } from 'lucide-react';
import { usersApi } from '../services/api.service';
import { ProfileSkeleton } from '../components/ui/Skeletons';
import { toast } from 'react-hot-toast';
import type { SkillOffered, SkillWanted } from '../types';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProfileBanner } from '../components/profile/ProfileBanner';

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
const PRIORITY_LEVELS = ['Low', 'Medium', 'High'] as const;

const TECH_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&colors=cyan,blue',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Aneka&colors=purple,pink',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Jack&colors=green,emerald',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Oreo&colors=amber,orange',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Simon&colors=indigo,violet',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Zoey&colors=red,rose',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Max&colors=yellow,amber',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Luna&colors=fuchsia,purple',
];

const COMMON_SKILLS = [
  'Full Stack Development', 'Frontend Development', 'Backend Development',
  'React', 'Node.js', 'TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'C#',
  'UI/UX Design', 'Figma', 'Graphic Design',
  'Data Science', 'Machine Learning', 'AI', 'Deep Learning', 'Data Analytics',
  'DevOps', 'AWS', 'Docker', 'Kubernetes', 'CI/CD',
  'Mobile Development', 'React Native', 'Flutter', 'iOS', 'Android', 'Swift', 'Kotlin',
  'Cybersecurity', 'Ethical Hacking', 'Blockchain', 'Web3', 'Smart Contracts',
  'SQL', 'MongoDB', 'PostgreSQL', 'Redis', 'GraphQL', 'REST APIs',
  'Marketing', 'SEO', 'Digital Marketing', 'Copywriting',
];

function AutocompleteInput({
  value,
  onChange,
  onEnter,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onEnter: () => void;
  placeholder: string;
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(blurTimerRef.current);
  }, []);

  const suggestions = value.trim()
    ? COMMON_SKILLS.filter(
        (s) =>
          s.toLowerCase().includes(value.toLowerCase()) &&
          s.toLowerCase() !== value.toLowerCase()
      ).slice(0, 5)
    : [];

  return (
    <div className="relative flex-1">
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => {
          clearTimeout(blurTimerRef.current);
          blurTimerRef.current = setTimeout(() => setShowSuggestions(false), 200);
        }}
        onKeyDown={(e) => e.key === 'Enter' && onEnter()}
        placeholder={placeholder}
        className="input w-full"
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1.5 bg-white border border-neutral-75 rounded-2xl shadow-dropdown overflow-hidden max-h-48 overflow-y-auto">
          {suggestions.map((s) => (
            <div
              key={s}
              className="px-4 py-2.5 hover:bg-neutral-50 cursor-pointer text-sm text-neutral-400 transition-colors duration-150"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(s);
                setShowSuggestions(false);
              }}
            >
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfilePage() {
  useDocumentTitle('Your Profile — SkillSwap');
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: () => usersApi.getMe(),
  });

  const profile = data?.data?.data;

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [bio, setBio] = useState('');
  const [skillsOffered, setSkillsOffered] = useState<SkillOffered[]>([]);
  const [skillsWanted, setSkillsWanted] = useState<SkillWanted[]>([]);
  const [newOfferedSkill, setNewOfferedSkill] = useState('');
  const [newOfferedLevel, setNewOfferedLevel] =
    useState<(typeof PROFICIENCY_LEVELS)[number]>('Intermediate');
  const [newWantedSkill, setNewWantedSkill] = useState('');
  const [newWantedPriority, setNewWantedPriority] =
    useState<(typeof PRIORITY_LEVELS)[number]>('Medium');

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? '');
      setAvatar(profile.avatar ?? '');
      setBio(profile.bio ?? '');
      setSkillsOffered(profile.skillsOffered ?? []);
      setSkillsWanted(profile.skillsWanted ?? []);
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () => usersApi.updateMe({ name, bio, avatar, skillsOffered, skillsWanted }),
    onSuccess: () => {
      toast.success('Profile updated');
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const avatarMutation = useMutation({
    mutationFn: (file: File) => usersApi.uploadAvatar(file),
    onSuccess: () => {
      toast.success('Avatar updated');
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: () => toast.error('Failed to upload avatar'),
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) avatarMutation.mutate(file);
  };

  const addOfferedSkill = () => {
    if (!newOfferedSkill.trim()) return;
    if (skillsOffered.some((s) => s.skillName.toLowerCase() === newOfferedSkill.toLowerCase())) {
      toast.error('Skill already added');
      return;
    }
    setSkillsOffered([
      ...skillsOffered,
      { skillName: newOfferedSkill.trim(), proficiency: newOfferedLevel },
    ]);
    setNewOfferedSkill('');
  };

  const addWantedSkill = () => {
    if (!newWantedSkill.trim()) return;
    if (skillsWanted.some((s) => s.skillName.toLowerCase() === newWantedSkill.toLowerCase())) {
      toast.error('Skill already added');
      return;
    }
    setSkillsWanted([
      ...skillsWanted,
      { skillName: newWantedSkill.trim(), priority: newWantedPriority },
    ]);
    setNewWantedSkill('');
  };

  if (isLoading) return <ProfileSkeleton />;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500">
          Edit profile
        </h1>
        <p className="text-neutral-300 text-sm mt-1">
          Update your profile details, offered skills, and topics you want to learn.
        </p>
      </div>

      <div className="space-y-6">
        {/* Avatar + Basic Info */}
        <div className="glass-card overflow-hidden">
          <ProfileBanner />
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="relative z-10 flex flex-col items-center gap-3 -mt-12">
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    id="avatar-input"
                    onChange={handleAvatarChange}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="relative group rounded-full ring-4 ring-white bg-white"
                    aria-label="Upload profile avatar"
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Avatar"
                        loading="lazy"
                        decoding="async"
                        className="w-24 h-24 avatar"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-[#16302B] flex items-center justify-center text-3xl font-bold text-white">
                        {name?.[0]?.toUpperCase() ?? <User className="w-10 h-10" />}
                      </div>
                    )}
                    <div className="absolute inset-0 rounded-full bg-neutral-500/50 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                  </button>
                  {avatarMutation.isPending && (
                    <div className="absolute inset-0 rounded-full bg-neutral-500/70 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {TECH_AVATARS.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setAvatar(url)}
                      className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-colors duration-150 bg-neutral-50 ${
                        avatar === url
                          ? 'border-[#16302B] ring-2 ring-[#8FB3A6]'
                          : 'border-neutral-75 hover:border-[#8FB3A6]'
                      }`}
                    >
                      <img
                        src={url}
                        alt="Avatar preset"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full flex-1 space-y-4 sm:pt-4">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-sm font-medium text-neutral-400 mb-2"
                  >
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input"
                    placeholder="Your name"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="profile-bio" className="block text-sm font-medium text-neutral-400 mb-2">
                Bio
              </label>
              <textarea
                id="profile-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="input resize-none"
                placeholder="Share what you are studying and what skills you want to trade..."
                maxLength={500}
              />
              <p className="font-mono tabular-nums text-xs text-neutral-200 mt-1 text-right">
                {bio.length}/500
              </p>
            </div>
          </div>
        </div>

        {/* Skills Offered */}
        <div className="glass-card p-6">
          <h2 className="font-heading text-lg font-semibold text-neutral-500 mb-4">
            Skills I can offer
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {skillsOffered.map((skill) => (
              <span
                key={skill.skillName}
                className="badge bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE] flex items-center gap-1.5 text-sm"
              >
                {skill.skillName}
                <span className="opacity-75 text-xs">· {skill.proficiency}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSkillsOffered(skillsOffered.filter((s) => s.skillName !== skill.skillName))
                  }
                  aria-label={`Remove ${skill.skillName}`}
                  className="hover:text-error-300 transition-colors duration-150 ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <AutocompleteInput
              value={newOfferedSkill}
              onChange={setNewOfferedSkill}
              onEnter={addOfferedSkill}
              placeholder="Add a skill..."
            />
            <div className="flex gap-2">
              <select
                value={newOfferedLevel}
                onChange={(e) =>
                  setNewOfferedLevel(e.target.value as (typeof PROFICIENCY_LEVELS)[number])
                }
                className="input sm:w-36 flex-1 sm:flex-initial"
              >
                {PROFICIENCY_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addOfferedSkill}
                aria-label="Add offered skill"
                className="btn-secondary px-4 flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Skills Wanted */}
        <div className="glass-card p-6">
          <h2 className="font-heading text-lg font-semibold text-neutral-500 mb-4">
            Skills I want to learn
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {skillsWanted.map((skill) => (
              <span key={skill.skillName} className="badge-warning flex items-center gap-1.5 text-sm">
                {skill.skillName}
                <span className="opacity-75 text-xs">· {skill.priority}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSkillsWanted(skillsWanted.filter((s) => s.skillName !== skill.skillName))
                  }
                  aria-label={`Remove ${skill.skillName}`}
                  className="hover:text-error-300 transition-colors duration-150 ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <AutocompleteInput
              value={newWantedSkill}
              onChange={setNewWantedSkill}
              onEnter={addWantedSkill}
              placeholder="Add a skill you want to learn..."
            />
            <div className="flex gap-2">
              <select
                value={newWantedPriority}
                onChange={(e) =>
                  setNewWantedPriority(e.target.value as (typeof PRIORITY_LEVELS)[number])
                }
                className="input sm:w-36 flex-1 sm:flex-initial"
              >
                {PRIORITY_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addWantedSkill}
                aria-label="Add wanted skill"
                className="btn-secondary px-4 flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Save */}
        <button
          type="button"
          id="save-profile"
          onClick={() => updateMutation.mutate()}
          disabled={updateMutation.isPending}
          className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white w-full py-3"
        >
          {updateMutation.isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save profile
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
