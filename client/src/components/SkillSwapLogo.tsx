interface SkillSwapLogoProps {
  variant?: 'default' | 'light';
  showSubtext?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function SkillSwapLogo({
  variant = 'default',
  showSubtext = false,
  size = 'md',
  className = '',
}: SkillSwapLogoProps) {
  const isLight = variant === 'light';
  const badgeFill = isLight ? '#F5F4F0' : '#16302B';
  const upperStroke = isLight ? '#16302B' : '#F5F4F0';
  const lowerStroke = isLight ? '#3D5245' : '#8FA89B';
  const wordmarkColor = isLight ? 'text-white' : 'text-[#14231D]';
  const subtextColor = isLight ? 'text-[#C2D6CE]' : 'text-[#4A544F]';
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill={badgeFill} />
        <path
          d="M21.5 9.5H13.5C11.2909 9.5 9.5 11.2909 9.5 13.5C9.5 15.7091 11.2909 17.5 13.5 17.5H17.5"
          stroke={upperStroke}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M10.5 22.5H18.5C20.7091 22.5 22.5 20.7091 22.5 18.5C22.5 16.2909 20.7091 14.5 18.5 14.5H14.5"
          stroke={lowerStroke}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>

      <span className="min-w-0">
        <span
          className={`font-heading ${textSize} font-bold tracking-[-0.03em] leading-none block ${wordmarkColor}`}
        >
          SkillSwap
        </span>
        {showSubtext && (
          <span className={`block mt-0.5 text-[11px] font-medium leading-none ${subtextColor}`}>
            Peer Learning
          </span>
        )}
      </span>
    </span>
  );
}
