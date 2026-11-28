import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { SkillSwapLogo } from '../components/SkillSwapLogo';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  useDocumentTitle(
    'Log In — SkillSwap',
    'Sign in to SkillSwap to review incoming skill swap requests, chat with peers, and verify skills.'
  );
  const { login, isLoggingIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (data: LoginForm) => login(data);

  return (
    <div className="min-h-screen flex bg-[#F5F4F0]">
      {/* Left panel — Deep Forest Slate */}
      <div className="hidden lg:flex flex-col justify-between w-[44%] p-12 bg-[#16302B] border-r border-[#264D45]">
        <Link to="/">
          <SkillSwapLogo variant="light" />
        </Link>

        <div className="space-y-6 max-w-sm">
          <h2 className="font-heading text-3xl font-bold leading-tight text-white">
            Teach what you know. Pick up what you need.
          </h2>
          <p className="text-[#C2D6CE] text-base leading-relaxed">
            Sign in to check your pending swap requests, active chats, and verified skill badges.
          </p>

          <div className="p-5 rounded-2xl bg-white/10 border border-white/15 space-y-3">
            {[
              'Match with peers by offered and wanted skills',
              'Verify technical skills with timed 5-question quizzes',
              'Coordinate sessions via direct chat and Jitsi video',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-[#F5F4F0]">
                <CheckCircle2 className="w-4 h-4 text-success-100 shrink-0 mt-0.5" />
                <span>{item}</span>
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
            <h1 className="font-heading text-2xl font-bold text-neutral-500 mb-1">Sign in</h1>
            <p className="text-neutral-300 text-sm">Enter your account credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="login-form">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-neutral-400 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
                <input
                  {...register('email')}
                  type="email"
                  id="login-email"
                  placeholder="you@university.edu"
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
                htmlFor="login-password"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  placeholder="Enter password"
                  className="input pl-10 pr-10"
                  autoComplete="current-password"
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

            <button
              type="submit"
              id="login-submit"
              disabled={isLoggingIn}
              className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white w-full py-2.5 text-sm mt-2"
            >
              {isLoggingIn ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-neutral-75">
            <p className="text-center text-neutral-300 text-sm">
              Need an account?{' '}
              <Link
                to="/register"
                className="font-medium text-[#16302B] hover:text-[#264D45] transition-colors duration-150"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
