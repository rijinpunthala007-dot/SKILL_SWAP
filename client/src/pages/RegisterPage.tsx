import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { SkillSwapLogo } from '../components/SkillSwapLogo';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const perks = [
  'Complementary offered and wanted skill matching',
  'Timed 5-question skill verification quizzes',
  'Points leaderboard and daily consistency streaks',
  'Direct chat threads and integrated video sessions',
];

export function RegisterPage() {
  useDocumentTitle(
    'Create Student Account — SkillSwap',
    'Create a free SkillSwap student account to offer skills, match with classmates, and schedule study swaps.'
  );
  const { register: registerUser, isRegistering } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = ({ name, email, password }: RegisterForm) => {
    registerUser({ name, email, password });
  };

  return (
    <div className="min-h-screen flex bg-[#F5F4F0]">
      {/* Left panel — Deep Forest Slate */}
      <div className="hidden lg:flex flex-col justify-between w-[44%] p-12 bg-[#16302B] border-r border-[#264D45]">
        <Link to="/">
          <SkillSwapLogo variant="light" />
        </Link>

        <div className="space-y-6 max-w-sm">
          <div>
            <h2 className="font-heading text-3xl font-bold leading-tight mb-3 text-white">
              Set up your student skill profile.
            </h2>
            <p className="text-[#C2D6CE] text-base leading-relaxed">
              Create your account to list offered skills, browse peers, and schedule study swaps.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/10 border border-white/15 space-y-3">
            {perks.map((perk) => (
              <div key={perk} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success-100 shrink-0 mt-0.5" />
                <span className="text-[#F5F4F0] text-sm">{perk}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#C2D6CE]">© {new Date().getFullYear()} SkillSwap</p>
      </div>

      {/* Right panel — Warm Stone Canvas + Pill Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[#F5F4F0]">
        <div className="w-full max-w-md glass-card p-8">
          <div className="lg:hidden flex justify-center mb-6">
            <SkillSwapLogo />
          </div>

          <div className="mb-6">
            <h1 className="font-heading text-2xl font-bold text-neutral-500 mb-1">
              Create account
            </h1>
            <p className="text-neutral-300 text-sm">Free for students, no fees or subscriptions</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="register-form">
            <div>
              <label
                htmlFor="register-name"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Full name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
                <input
                  {...register('name')}
                  type="text"
                  id="register-name"
                  placeholder="Alice Johnson"
                  className="input pl-10"
                  autoComplete="name"
                />
              </div>
              {errors.name && (
                <p className="text-error-300 text-xs mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.name.message}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
                <input
                  {...register('email')}
                  type="email"
                  id="register-email"
                  placeholder="alice@university.edu"
                  className="input pl-10"
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <p className="text-error-300 text-xs mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  id="register-password"
                  placeholder="Minimum 8 characters"
                  className="input pl-10 pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-200 hover:text-neutral-400 transition-colors duration-150"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-error-300 text-xs mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
                <input
                  {...register('confirmPassword')}
                  type={showPassword ? 'text' : 'password'}
                  id="register-confirm-password"
                  placeholder="Repeat password"
                  className="input pl-10"
                  autoComplete="new-password"
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-error-300 text-xs mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.confirmPassword.message}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              id="register-submit"
              disabled={isRegistering}
              className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white w-full py-2.5 text-sm mt-2"
            >
              {isRegistering ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Create account <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-neutral-75">
            <p className="text-center text-neutral-300 text-sm">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-[#16302B] hover:text-[#264D45] transition-colors duration-150"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
