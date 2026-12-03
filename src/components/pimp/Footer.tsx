"use client";
import React from 'react';
import { CATEGORIES, VideoCategory } from '../../data/pimp-catalog';

interface FooterProps {
  onSelectCategory: (cat: VideoCategory) => void;
  onOpenUpload: () => void;
  onWatchLive: () => void;
  onResetHome: () => void;
  onOpenCreators?: (preset?: 'all' | 'verified' | 'collab') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenUpload,
  onWatchLive,
  onResetHome,
  onOpenCreators,
}) => {
  return (
    <footer className="mt-12 sm:mt-16 border-t border-[var(--pb-border)] bg-[var(--pb-bg-elevated)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-24 md:pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {/* Column 1: Discover */}
          <div>
            <h3 className="font-display text-lg tracking-wide text-[var(--pb-text-primary)] mb-3">
              Discover
            </h3>
            <ul className="space-y-2 text-sm text-[var(--pb-text-muted)]">
              <li>
                <button
                  type="button"
                  onClick={onResetHome}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Featured Reels
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onWatchLive}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Live Sessions
                </button>
              </li>
              {CATEGORIES.slice(1, 5).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="font-display text-lg tracking-wide text-[var(--pb-text-primary)] mb-3">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-[var(--pb-text-muted)]">
              {CATEGORIES.slice(5).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('All');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Browse All
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Creators */}
          <div>
            <h3 className="font-display text-lg tracking-wide text-[var(--pb-text-primary)] mb-3">
              Creators
            </h3>
            <ul className="space-y-2 text-sm text-[var(--pb-text-muted)]">
              <li>
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Upload a Video
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenCreators ? onOpenCreators('all') : onResetHome())}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Featured Creators
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  4K Encoding Specs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenCreators ? onOpenCreators('verified') : onResetHome())}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Verified Studio Badges
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Platform */}
          <div>
            <h3 className="font-display text-lg tracking-wide text-[var(--pb-text-primary)] mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-[var(--pb-text-muted)]">
              <li>
                <a href="#top" className="hover:text-[var(--pb-accent)] transition-colors">
                  Community Guidelines
                </a>
              </li>
              <li>
                <a href="#top" className="hover:text-[var(--pb-accent)] transition-colors">
                  Creator Terms
                </a>
              </li>
              <li>
                <a href="#top" className="hover:text-[var(--pb-accent)] transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#top" className="hover:text-[var(--pb-accent)] transition-colors">
                  Copyright &amp; Licensing
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Clean Legal & Brand Row */}
        <div className="mt-10 pt-6 border-t border-[var(--pb-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--pb-text-muted)]">
          <div className="flex items-center gap-2">
            <span className="font-display text-base text-[var(--pb-text-primary)]">PlumReel</span>
            <span>·</span>
            <span>Ad-free independent creator video &amp; motion platform</span>
          </div>
          <p>© {new Date().getFullYear()} PlumReel Media. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
