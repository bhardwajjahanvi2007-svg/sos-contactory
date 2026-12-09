import React, { useEffect, useState } from 'react';
import { Footprints, CheckCircle2, Clock, AlertCircle, X } from 'lucide-react';
import { SafeWalkState } from '../types/sos';

interface SafeWalkTimerCardProps {
  safeWalk: SafeWalkState;
  durationOptions: number[];
  onStartWalk: (durationMinutes: number, destination: string) => void;
  onMarkSafe: () => void;
  onRequestSosFromTimer: () => void;
}

function formatCountdown(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.ceil(msRemaining / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SafeWalkTimerCard({
  safeWalk,
  durationOptions,
  onStartWalk,
  onMarkSafe,
  onRequestSosFromTimer,
}: SafeWalkTimerCardProps) {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(
    safeWalk.durationMinutes || durationOptions[1] || 10
  );
  const [destination, setDestination] = useState<string>(safeWalk.destination || '');
  const [remainingMs, setRemainingMs] = useState<number>(0);

  useEffect(() => {
    setDestination(safeWalk.destination || '');
  }, [safeWalk.destination]);

  useEffect(() => {
    if (safeWalk.status !== 'running' || !safeWalk.endsAt) {
      setRemainingMs(0);
      return;
    }

    const updateRemaining = () => {
      const diff = Math.max(0, (safeWalk.endsAt ?? 0) - Date.now());
      setRemainingMs(diff);
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 500);
    return () => window.clearInterval(timer);
  }, [safeWalk.status, safeWalk.endsAt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartWalk(selectedMinutes, destination.trim() || 'Campus Hostel');
  };

  return (
    <section
      aria-labelledby="safe-walk-heading"
      className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
        safeWalk.status === 'expired'
          ? 'bg-red-50 border-red-300'
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              safeWalk.status === 'expired'
                ? 'bg-red-600 text-white'
                : safeWalk.status === 'running'
                ? 'bg-red-50 text-red-600'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Footprints className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="safe-walk-heading" className="font-display text-lg font-bold text-gray-900">
              Safe Walk Check-In Timer
            </h2>
            <p className="text-xs text-gray-600 mt-0.5">
              Set an arrival countdown when walking across campus alone. Reminds you to check in.
            </p>
          </div>
        </div>

        {safeWalk.status === 'running' && (
          <div className="flex items-center gap-2 shrink-0">
            <Clock className="w-4 h-4 text-red-600" aria-hidden="true" />
            <span className="font-mono text-2xl font-bold text-red-600 tabular-nums">
              {formatCountdown(remainingMs)}
            </span>
          </div>
        )}
      </div>

      {safeWalk.status === 'idle' && (
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="safe-walk-destination"
              className="block text-xs font-semibold text-gray-700 mb-1.5"
            >
              Where are you walking to?
            </label>
            <input
              id="safe-walk-destination"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g., Hostel Block B, Main Gate"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
            />
          </div>

          <div className="md:col-span-4">
            <span className="block text-xs font-semibold text-gray-700 mb-1.5">
              Expected Walk Time
            </span>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-xl">
              {durationOptions.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setSelectedMinutes(mins)}
                  className={`min-h-[36px] rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                    selectedMinutes === mins
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Start Walk Timer
            </button>
          </div>
        </form>
      )}

      {safeWalk.status === 'running' && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Walking to: {safeWalk.destination}
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              Tap &ldquo;I Arrived Safely&rdquo; once you reach your destination, or trigger SOS if you need help.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onMarkSafe}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>I Arrived Safely</span>
            </button>
            <button
              type="button"
              onClick={onRequestSosFromTimer}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span>Need Help</span>
            </button>
          </div>
        </div>
      )}

      {safeWalk.status === 'expired' && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-red-700">
              Walk timer finished for {safeWalk.destination} — Did you arrive safely?
            </p>
            <p className="text-xs text-gray-700 mt-0.5">
              Confirm you are safe to dismiss, or prepare your SOS draft for your trusted contacts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onMarkSafe}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Yes, I&rsquo;m Safe</span>
            </button>
            <button
              type="button"
              onClick={onRequestSosFromTimer}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span>Prepare SOS Draft</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
