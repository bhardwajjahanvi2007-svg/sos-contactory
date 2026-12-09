import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  RefreshCw,
  Copy,
  Share2,
  Phone,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  MessageSquare,
  Volume2,
  VolumeX,
  IdCard,
} from 'lucide-react';
import {
  FrontendOptionsCatalog,
  LocationState,
  PageId,
  SafeWalkState,
  SafetyProfile,
  SosSituation,
  TrustedContact,
} from '../types/sos';
import { QuickContactPanel } from './QuickContactPanel';
import { SafeWalkTimerCard } from './SafeWalkTimerCard';
import { formatSmsHref, formatTelHref } from '../utils/sosHelpers';

interface SosHomePageProps {
  options: FrontendOptionsCatalog;
  profile: SafetyProfile;
  contacts: TrustedContact[];
  location: LocationState;
  draftMessage: string;
  sosDraftReady: boolean;
  situation: SosSituation;
  alarmActive: boolean;
  safeWalk: SafeWalkState;
  onSituationChange: (situation: SosSituation) => void;
  onToggleAlarm: () => void;
  onOpenEmergencyCard: () => void;
  onStartSafeWalk: (durationMinutes: number, destination: string) => void;
  onMarkSafeWalkComplete: () => void;
  onRequestSosConfirm: () => void;
  onDismissSosDraft: () => void;
  onDetectLocation: () => void;
  onLandmarkChange: (value: string) => void;
  onCopyDraft: () => void;
  onRequestShareConfirm: () => void;
  onRequestSmsConfirm: (contact: TrustedContact) => void;
  onNavigate: (page: PageId) => void;
}

const HOLD_DURATION_MS = 950;
const RING_RADIUS = 96;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function SosHomePage({
  options,
  profile,
  contacts,
  location,
  draftMessage,
  sosDraftReady,
  situation,
  alarmActive,
  safeWalk,
  onSituationChange,
  onToggleAlarm,
  onOpenEmergencyCard,
  onStartSafeWalk,
  onMarkSafeWalkComplete,
  onRequestSosConfirm,
  onDismissSosDraft,
  onDetectLocation,
  onLandmarkChange,
  onCopyDraft,
  onRequestShareConfirm,
  onRequestSmsConfirm,
  onNavigate,
}: SosHomePageProps) {
  const [landmarkInput, setLandmarkInput] = useState(location.landmark);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const holdTriggeredRef = useRef(false);

  useEffect(() => {
    setLandmarkInput(location.landmark);
  }, [location.landmark]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.cancelAnimationFrame(holdTimerRef.current);
      }
    };
  }, []);

  const hasSampleContacts = contacts.some((c) => c.isSample);
  const primaryContact = contacts[0] ?? null;

  const stopHold = () => {
    if (holdTimerRef.current !== null) {
      window.cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => {
    holdTriggeredRef.current = false;
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(ratio);

      if (ratio >= 1) {
        holdTriggeredRef.current = true;
        stopHold();
        onRequestSosConfirm();
        return;
      }
      holdTimerRef.current = window.requestAnimationFrame(tick);
    };

    holdTimerRef.current = window.requestAnimationFrame(tick);
  };

  const handleSosClick = () => {
    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }
    onRequestSosConfirm();
  };

  const handleLandmarkBlur = () => {
    if (landmarkInput !== location.landmark) {
      onLandmarkChange(landmarkInput);
    }
  };

  const handleLandmarkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLandmarkChange(landmarkInput);
  };

  const handleQuickZoneSelect = (zone: string) => {
    setLandmarkInput(zone);
    onLandmarkChange(zone);
  };

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - holdProgress);

  return (
    <div className="space-y-6">
      {/* Sample Contacts Gentle Reminder */}
      {hasSampleContacts && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Sample contacts are currently loaded
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                Replace sample phone numbers with your real family or campus friends before an emergency.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contacts')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center transition-colors"
          >
            Update Contacts
          </button>
        </div>
      )}

      {/* User-Confirmed SOS Draft Ready Banner */}
      {sosDraftReady && (
        <section
          aria-live="polite"
          className="bg-red-50 border border-red-200 rounded-2xl p-5 sm:p-6"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-bold text-gray-900">
                  SOS Emergency Draft Ready
                </h2>
                <p className="text-sm text-gray-700 mt-1 max-w-2xl leading-relaxed">
                  Your message draft with current details is prepared below. Choose Copy, Share, or
                  SMS/Call to send it yourself — CampusSOS does not automatically send messages or
                  dispatch emergency services.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissSosDraft}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-100/50 text-xs font-semibold text-red-700 whitespace-nowrap self-start transition-colors"
            >
              Reset Alert Draft
            </button>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-white border border-red-200">
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 leading-relaxed">
              {draftMessage}
            </pre>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCopyDraft}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copy SOS Message</span>
            </button>

            <button
              type="button"
              onClick={onRequestShareConfirm}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Share Message</span>
            </button>

            {primaryContact && (
              <>
                <a
                  href={formatSmsHref(primaryContact.phone, draftMessage)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-gray-700" aria-hidden="true" />
                  <span>Open SMS ({primaryContact.name})</span>
                </a>
                <a
                  href={formatTelHref(primaryContact.phone)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4 text-red-600" aria-hidden="true" />
                  <span>Call {primaryContact.name}</span>
                </a>
              </>
            )}
          </div>
        </section>
      )}

      {/* Primary Two-Column Layout: SOS Hero + Quick Contact Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Dominant SOS Trigger Card */}
        <section
          aria-labelledby="sos-hero-heading"
          className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-red-600 tracking-wide">
              Campus Student Safety Tool
              {profile.displayName.trim() ? ` · ${profile.displayName.trim()}` : ''}
            </p>
            <h1
              id="sos-hero-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-gray-900 mt-2 tracking-tight text-balance"
            >
              Need immediate help on campus?
            </h1>
            <p className="text-sm text-gray-600 mt-2 max-w-xl leading-relaxed">
              Select your situation and tap or hold the red SOS button to confirm and draft your
              location-tagged alert.
            </p>

            {/* Interactive Situation Context Selector */}
            <div className="mt-4">
              <span className="block text-xs font-medium text-gray-500 mb-2">
                Select Situation Context:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-xl">
                {options.situationPresets.map((item) => {
                  const active = situation === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSituationChange(item.id)}
                      className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-red-600 shadow-xs'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tactile Hold-or-Tap Red SOS Button with SVG Progress Ring */}
          <div className="my-7 flex flex-col items-center justify-center">
            <div className="relative w-52 h-52 flex items-center justify-center">
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 212 212"
                aria-hidden="true"
              >
                <circle
                  cx="106"
                  cy="106"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#FEE2E2"
                  strokeWidth="8"
                />
                <circle
                  cx="106"
                  cy="106"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>

              <button
                type="button"
                onPointerDown={startHold}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                onClick={handleSosClick}
                aria-label="Press or hold for Emergency SOS Confirmation"
                className="w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-red-600 hover:bg-red-700 active:scale-[0.96] text-white shadow-lg shadow-red-600/25 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-red-600 focus-visible:ring-offset-4"
              >
                <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
                  SOS
                </span>
                <span className="text-[11px] font-medium text-red-100 px-3 text-center">
                  {holdProgress > 0.05 ? 'Keep Holding...' : 'Tap or Hold 1s'}
                </span>
              </button>
            </div>

            {/* Campus Safety Utility Strip (Audible Alarm + Passersby Screen Card) */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onToggleAlarm}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
                  alarmActive
                    ? 'bg-red-600 border-red-600 text-white hover:bg-red-700'
                    : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50'
                }`}
              >
                {alarmActive ? (
                  <>
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                    <span>Stop Alert Tone</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-red-600" aria-hidden="true" />
                    <span>Play Attention Tone</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenEmergencyCard}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <IdCard className="w-4 h-4 text-gray-700" aria-hidden="true" />
                <span>Emergency ID Card</span>
              </button>
            </div>
          </div>

          {/* Compact Status Strip */}
          <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-gray-500">Trusted Contacts</span>
              <span className="font-semibold text-gray-900 tabular-nums">
                {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'} ready
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-gray-500">GPS Status</span>
              <span className="font-semibold text-gray-900">
                {location.status === 'ready'
                  ? 'Coordinates captured'
                  : location.status === 'locating'
                  ? 'Detecting location...'
                  : location.status === 'error'
                  ? 'Manual landmark mode'
                  : 'Not yet detected'}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-gray-500">Profile Name</span>
              <span className="font-semibold text-gray-900 truncate">
                {profile.displayName.trim() || 'Not set (Setup)'}
              </span>
            </div>
          </div>
        </section>

        {/* Right: Quick Contact Panel */}
        <div className="lg:col-span-5 flex flex-col">
          <QuickContactPanel
            contacts={contacts}
            helplines={options.campusHelplines}
            onNavigateContacts={() => onNavigate('contacts')}
            onRequestSmsConfirm={onRequestSmsConfirm}
          />
        </div>
      </div>

      {/* Novel Feature: Safe Walk Check-In Timer */}
      <SafeWalkTimerCard
        safeWalk={safeWalk}
        durationOptions={options.safeWalkDurations}
        onStartWalk={onStartSafeWalk}
        onMarkSafe={onMarkSafeWalkComplete}
        onRequestSosFromTimer={onRequestSosConfirm}
      />

      {/* Secondary Two-Column Row: Current Location Section + Message Preview Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Current Location Section */}
        <section
          aria-labelledby="location-section-heading"
          className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="location-section-heading"
                  className="font-display text-lg font-bold text-gray-900"
                >
                  Current Location
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Detect GPS or tap a campus zone below
                </p>
              </div>
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={location.status === 'locating'}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-60 text-xs font-semibold text-gray-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${location.status === 'locating' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{location.status === 'locating' ? 'Locating...' : 'Detect GPS'}</span>
              </button>
            </div>

            {/* GPS Coordinates Box */}
            <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  {location.status === 'ready' &&
                  location.latitude !== null &&
                  location.longitude !== null ? (
                    <>
                      <p className="text-xs font-semibold text-gray-900">
                        GPS Coordinates Ready
                      </p>
                      <p className="font-mono text-sm text-gray-800 mt-1 tabular-nums">
                        {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 tabular-nums">
                        Accuracy ~{location.accuracy ? Math.round(location.accuracy) : '--'}m
                        {location.updatedAt ? ` · Updated ${location.updatedAt}` : ''}
                      </p>
                    </>
                  ) : location.status === 'error' ? (
                    <>
                      <p className="text-xs font-semibold text-red-700">GPS Unavailable</p>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        {location.errorMessage ||
                          'Location access was denied or unavailable. Select or type your campus landmark below.'}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-semibold text-gray-900">
                        {location.status === 'locating'
                          ? 'Requesting device GPS location...'
                          : 'GPS not captured yet'}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        Tap &ldquo;Detect GPS&rdquo; for coordinates, or pick a campus zone below.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 1-Tap Campus Zone Quick-Picks */}
            <div className="mt-4">
              <span className="block text-xs font-medium text-gray-500 mb-2">
                Quick Campus Zones:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {options.campusQuickZones.map((zone) => {
                  const selected = location.landmark.trim().toLowerCase() === zone.toLowerCase();
                  return (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => handleQuickZoneSelect(zone)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        selected
                          ? 'border-red-300 bg-red-50 text-red-700 font-semibold'
                          : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {zone}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Manual Campus Landmark Input */}
            <form onSubmit={handleLandmarkSubmit} className="mt-4">
              <label
                htmlFor="campus-landmark-input"
                className="block text-xs font-semibold text-gray-700 mb-1.5"
              >
                Exact Campus Landmark / Floor
              </label>
              <div className="flex gap-2">
                <input
                  id="campus-landmark-input"
                  type="text"
                  value={landmarkInput}
                  onChange={(e) => setLandmarkInput(e.target.value)}
                  onBlur={handleLandmarkBlur}
                  placeholder="e.g., Central Library 2nd Floor, Hostel Block B"
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Save Spot
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Emergency Message Preview Card */}
        <section
          aria-labelledby="home-message-preview-heading"
          className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="home-message-preview-heading"
                  className="font-display text-lg font-bold text-gray-900"
                >
                  Emergency Message Preview
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Live draft tailored to your selected situation
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('preview')}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Preview</span>
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 leading-relaxed max-h-56 overflow-y-auto">
                {draftMessage}
              </pre>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCopyDraft}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Message</span>
              </button>
              <button
                type="button"
                onClick={onRequestShareConfirm}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="text-xs font-semibold text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 min-h-[36px]"
            >
              <span>Safety Setup</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
