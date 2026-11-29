import { useEffect } from 'react';
import { X } from 'lucide-react';

interface DemoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DemoVideoModal({ isOpen, onClose }: DemoVideoModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SkillSwap 20-second demo video"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#16302B]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close demo video"
        className="fixed top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 flex items-center justify-center transition-colors duration-150"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full aspect-video rounded-2xl overflow-hidden border border-white/15 bg-[#0F221E] shadow-2xl"
      >
        <video
          src="/demo.mp4"
          poster="/og-preview.png"
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
