"use client";
import React from 'react';
import { Home, Radio, Users, PlusCircle } from 'lucide-react';

interface MobileBottomNavProps {
  activeRoute: 'home' | 'video' | 'videos' | 'creator' | 'creators' | 'user' | 'tag' | 'category';
  isLiveActive?: boolean;
  onHome: () => void;
  onWatchLive: () => void;
  onCreators: () => void;
  onUpload: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeRoute,
  isLiveActive = false,
  onHome,
  onWatchLive,
  onCreators,
  onUpload,
}) => {
  const items = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: activeRoute === 'home',
      onClick: onHome,
    },
    {
      id: 'live',
      label: 'Live',
      icon: Radio,
      active: activeRoute === 'video' && isLiveActive,
      onClick: onWatchLive,
    },
    {
      id: 'creators',
      label: 'Creators',
      icon: Users,
      active: activeRoute === 'creators' || activeRoute === 'creator',
      onClick: onCreators,
    },
    {
      id: 'upload',
      label: 'Upload',
      icon: PlusCircle,
      active: false,
      onClick: onUpload,
    },
  ] as const;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--pb-border)] bg-[var(--pb-bg-base)]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 h-16 items-center">
        {items.map(({ id, label, icon: Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-current={active ? 'page' : undefined}
            className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer active:scale-95 ${
              active
                ? 'text-[var(--pb-accent)]'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.4 : 2} />
            <span className="text-[11px] font-bold tracking-tight leading-none">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
