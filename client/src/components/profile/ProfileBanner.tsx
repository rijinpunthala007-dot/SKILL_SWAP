export function ProfileBanner() {
  return (
    <div className="h-28 sm:h-36 relative overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#16302B] via-[#1E3B34] to-[#2C4A40] ring-1 ring-inset ring-white/10">
      {/* Masked architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(245,244,240,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,244,240,0.18) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          maskImage: 'radial-gradient(ellipse at 75% 20%, black 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 75% 20%, black 20%, transparent 80%)',
        }}
      />

      {/* Warm burnt-amber ambient highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(217,119,54,0.14),transparent_48%)]"
      />
    </div>
  );
}
