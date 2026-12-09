import React from 'react';
import {
  Building2,
  ShieldAlert,
  Users,
  MessageSquareText,
  Settings2,
  AlertCircle,
} from 'lucide-react';
import { PageId } from '../types/sos';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onQuickSosTrigger: () => void;
}

const NAV_ITEMS: {
  id: PageId;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'university', label: 'University', mobileLabel: 'Campus', icon: Building2 },
  { id: 'home', label: 'SOS Home', mobileLabel: 'SOS', icon: ShieldAlert },
  { id: 'contacts', label: 'Contacts', mobileLabel: 'Contacts', icon: Users },
  { id: 'preview', label: 'Message', mobileLabel: 'Message', icon: MessageSquareText },
  { id: 'setup', label: 'Setup', mobileLabel: 'Setup', icon: Settings2 },
];

export function Navbar({ currentPage, onNavigate, onQuickSosTrigger }: NavbarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('university')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-gray-900 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-md px-1"
          >
            Campus<span className="text-red-600">SOS</span>
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links (Desktop) */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-md px-1 ${
                    isActive
                      ? 'text-red-600 font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-1 -bottom-[17px] h-0.5 bg-red-600 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onQuickSosTrigger}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Trigger SOS</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200"
      >
        <div className="grid grid-cols-5 h-14">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 transition-colors focus:outline-none focus-visible:bg-gray-100 ${
                  isActive ? 'text-red-600 font-semibold' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} aria-hidden="true" />
                <span className="text-[11px] leading-none whitespace-nowrap">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
