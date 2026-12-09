import React, { useEffect, useState } from 'react';
import {
  Save,
  RotateCcw,
  UserCheck,
  ShieldCheck,
  MapPin,
  Users,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Circle,
  IdCard,
  HeartPulse,
  History,
} from 'lucide-react';
import {
  FrontendOptionsCatalog,
  LocationPreference,
  LocationState,
  PageId,
  SafetyProfile,
  SosDraftRecord,
  TrustedContact,
} from '../types/sos';

interface SafetySetupPageProps {
  options: FrontendOptionsCatalog;
  profile: SafetyProfile;
  contacts: TrustedContact[];
  location: LocationState;
  sosDrafts: SosDraftRecord[];
  onSaveProfile: (updated: SafetyProfile) => void;
  onNavigate: (page: PageId) => void;
  onDetectLocation: () => void;
  onOpenEmergencyCard: () => void;
  onClearSosDrafts: () => void;
  onRequestResetAll: () => void;
}

export function SafetySetupPage({
  options,
  profile,
  contacts,
  location,
  sosDrafts,
  onSaveProfile,
  onNavigate,
  onDetectLocation,
  onOpenEmergencyCard,
  onClearSosDrafts,
  onRequestResetAll,
}: SafetySetupPageProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [campusName, setCampusName] = useState(profile.campusName);
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup ?? '');
  const [medicalNote, setMedicalNote] = useState(profile.medicalNote ?? '');
  const [customMessage, setCustomMessage] = useState(profile.customMessage);
  const [locationPreference, setLocationPreference] = useState<LocationPreference>(
    profile.locationPreference
  );
  const [errors, setErrors] = useState<{ displayName?: string; customMessage?: string }>({});

  useEffect(() => {
    setDisplayName(profile.displayName);
    setCampusName(profile.campusName);
    setBloodGroup(profile.bloodGroup ?? '');
    setMedicalNote(profile.medicalNote ?? '');
    setCustomMessage(profile.customMessage);
    setLocationPreference(profile.locationPreference);
  }, [profile]);

  const hasDisplayName = Boolean(profile.displayName.trim());
  const hasRealContacts = contacts.some((c) => !c.isSample);
  const hasLocationReady = location.status === 'ready' || Boolean(location.landmark.trim());
  const hasMedical = Boolean(profile.bloodGroup?.trim() || profile.medicalNote?.trim());

  const readinessItems = [
    {
      label: 'Student display name saved',
      done: hasDisplayName,
      actionLabel: 'Set name',
      onClick: () => document.getElementById('setup-display-name')?.focus(),
    },
    {
      label: 'Real trusted contact added',
      done: hasRealContacts,
      actionLabel: 'Add contact',
      onClick: () => onNavigate('contacts'),
    },
    {
      label: 'GPS or campus landmark ready',
      done: hasLocationReady,
      actionLabel: 'Check GPS',
      onClick: onDetectLocation,
    },
    {
      label: 'Blood group or medical note added',
      done: hasMedical,
      actionLabel: 'Add info',
      onClick: () => document.getElementById('setup-blood-group')?.focus(),
    },
  ];

  const completedCount = readinessItems.filter((item) => item.done).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = displayName.trim();
    const trimmedMessage = customMessage.trim();
    const nextErrors: { displayName?: string; customMessage?: string } = {};

    if (!trimmedName) {
      nextErrors.displayName = 'Please enter your display name so contacts know who sent the SOS.';
    } else if (trimmedName.length < 2) {
      nextErrors.displayName = 'Display name must be at least 2 characters.';
    }

    if (!trimmedMessage) {
      nextErrors.customMessage = 'Default SOS message cannot be empty.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSaveProfile({
      displayName: trimmedName,
      campusName: campusName.trim(),
      bloodGroup: bloodGroup.trim(),
      medicalNote: medicalNote.trim(),
      customMessage: trimmedMessage,
      locationPreference,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Safety Setup
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Personalize your student profile, emergency medical card, SOS message, and location preferences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onOpenEmergencyCard}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-900 inline-flex items-center gap-1.5 transition-colors"
          >
            <IdCard className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
            <span>Emergency ID Card</span>
          </button>
          <button
            type="button"
            onClick={onRequestResetAll}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 text-xs font-semibold text-red-600 inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset All Data</span>
          </button>
        </div>
      </div>

      {/* Interactive Safety Readiness Checklist */}
      <section
        aria-labelledby="readiness-heading"
        className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100">
          <div>
            <h2 id="readiness-heading" className="font-display text-base font-bold text-gray-900">
              Campus Safety Readiness
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Complete these steps so your SOS drafts and ID card are saved on the server
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-gray-700 tabular-nums">
            {completedCount} / {readinessItems.length} ready
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {readinessItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`text-left p-3.5 rounded-xl border transition-colors min-h-[44px] flex items-start gap-2.5 ${
                item.done
                  ? 'border-gray-200 bg-gray-50/70 hover:bg-gray-100/70'
                  : 'border-red-200 bg-red-50/40 hover:bg-red-50'
              }`}
            >
              {item.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Circle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="text-xs font-semibold text-gray-900 leading-snug">{item.label}</p>
                <p className="text-[11px] font-medium text-gray-600 mt-1">
                  {item.done ? 'Completed' : `${item.actionLabel} →`}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Profile, Medical Info, Message Customization & Location Preferences Form */}
        <form
          onSubmit={handleSave}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-6"
        >
          {/* Identity Section */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <UserCheck className="w-4 h-4 text-red-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-gray-900">Student Profile</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div>
                <label
                  htmlFor="setup-display-name"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Display Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="setup-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (errors.displayName) setErrors((p) => ({ ...p, displayName: undefined }));
                  }}
                  placeholder="e.g., Aarav Sharma"
                  aria-invalid={Boolean(errors.displayName)}
                  className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                    errors.displayName
                      ? 'border-red-500 focus:ring-red-600'
                      : 'border-gray-300 focus:ring-red-600 focus:border-red-600'
                  }`}
                />
                {errors.displayName && (
                  <p className="text-xs font-medium text-red-600 mt-1.5">{errors.displayName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="setup-campus-name"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Campus / Hostel (Optional)
                </label>
                <input
                  id="setup-campus-name"
                  type="text"
                  value={campusName}
                  onChange={(e) => setCampusName(e.target.value)}
                  placeholder="e.g., North Campus · Hostel B"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>
            </div>
          </div>

          {/* Emergency Medical & ID Card Info */}
          <div className="pt-2">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <HeartPulse className="w-4 h-4 text-red-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-gray-900">
                Emergency Medical Card Info (Optional)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label
                  htmlFor="setup-blood-group"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Blood Group
                </label>
                <select
                  id="setup-blood-group"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                >
                  {options.bloodGroups.map((bg) => (
                    <option key={bg || 'none'} value={bg}>
                      {bg || 'Not specified'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="setup-medical-note"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Allergies / Medical Note
                </label>
                <input
                  id="setup-medical-note"
                  type="text"
                  value={medicalNote}
                  onChange={(e) => setMedicalNote(e.target.value)}
                  placeholder="e.g., Asthma inhaler in bag, Penicillin allergy"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>
            </div>
          </div>

          {/* Emergency Message Customization */}
          <div className="pt-2">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
              <h2 className="font-display text-lg font-bold text-gray-900">
                Emergency Message Template
              </h2>
              <button
                type="button"
                onClick={() => {
                  setCustomMessage(options.defaultSosMessage);
                  setErrors((p) => ({ ...p, customMessage: undefined }));
                }}
                className="text-xs font-semibold text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 min-h-[32px] px-2 rounded-lg hover:bg-gray-100"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Default</span>
              </button>
            </div>

            <div className="mt-4">
              <label
                htmlFor="setup-custom-message"
                className="block text-xs font-semibold text-gray-700 mb-1.5"
              >
                Default SOS Message <span className="text-red-600">*</span>
              </label>
              <textarea
                id="setup-custom-message"
                rows={3}
                value={customMessage}
                onChange={(e) => {
                  setCustomMessage(e.target.value);
                  if (errors.customMessage) setErrors((p) => ({ ...p, customMessage: undefined }));
                }}
                aria-invalid={Boolean(errors.customMessage)}
                className={`w-full p-3.5 rounded-xl border text-sm text-gray-900 leading-relaxed focus:outline-none focus:ring-2 ${
                  errors.customMessage
                    ? 'border-red-500 focus:ring-red-600'
                    : 'border-gray-300 focus:ring-red-600 focus:border-red-600'
                }`}
              />
              {errors.customMessage && (
                <p className="text-xs font-medium text-red-600 mt-1.5">{errors.customMessage}</p>
              )}

              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 mb-2">Quick templates:</p>
                <div className="flex flex-wrap gap-2">
                  {options.quickMessagePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCustomMessage(preset);
                        setErrors((p) => ({ ...p, customMessage: undefined }));
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-medium text-gray-700 transition-colors"
                    >
                      Preset {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Location Sharing Preferences */}
          <div className="pt-2">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-gray-900">
                  Location Sharing Preference
                </h2>
              </div>
              <button
                type="button"
                onClick={onDetectLocation}
                className="text-xs font-semibold text-red-600 hover:text-red-700 min-h-[36px] px-2.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                Test GPS Access
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {options.locationPreferences.map((option) => (
                <label
                  key={option.value}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    locationPreference === option.value
                      ? 'border-red-300 bg-red-50/40'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="locationPreference"
                    value={option.value}
                    checked={locationPreference === option.value}
                    onChange={() => setLocationPreference(option.value)}
                    className="mt-0.5 w-4 h-4 accent-red-600 cursor-pointer shrink-0"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-gray-900">{option.title}</span>
                    <span className="block text-xs text-gray-600 mt-0.5 leading-relaxed">
                      {option.desc}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save Safety Setup</span>
            </button>
          </div>
        </form>

        {/* Right: Trusted Contacts Overview + Safety Guidelines + Saved Draft Log */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Trusted Contacts Management Card */}
          <section
            aria-labelledby="setup-contacts-heading"
            className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-red-600" aria-hidden="true" />
                <h2 id="setup-contacts-heading" className="font-display text-lg font-bold text-gray-900">
                  Trusted Contacts Summary
                </h2>
              </div>
              <span className="text-xs font-medium text-gray-500 tabular-nums">
                {contacts.length} saved
              </span>
            </div>

            {contacts.length === 0 ? (
              <p className="text-sm text-gray-600 mt-4">
                No trusted contacts saved yet. Add at least 2 contacts for emergencies.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 mt-2">
                {contacts.slice(0, 4).map((contact) => (
                  <li key={contact.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{contact.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        Priority {contact.priority}
                        <span aria-hidden="true"> · </span>
                        {contact.relation}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-gray-700 tabular-nums shrink-0">
                      {contact.phone}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-900 inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Manage Trusted Contacts</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </section>

          {/* Recent Confirmed SOS Drafts Saved on Backend */}
          <section
            aria-labelledby="draft-history-heading"
            className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-red-600" aria-hidden="true" />
                <h2 id="draft-history-heading" className="font-display text-lg font-bold text-gray-900">
                  Saved SOS Draft Log
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-medium text-gray-500 tabular-nums">
                  {sosDrafts.length} recorded
                </span>
                {sosDrafts.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSosDrafts}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 min-h-[32px] px-2 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Clear Log
                  </button>
                )}
              </div>
            </div>

            {sosDrafts.length === 0 ? (
              <p className="text-xs text-gray-600 mt-3 leading-relaxed">
                No SOS drafts confirmed yet. When you confirm an SOS draft on SOS Home, a timestamped
                record is saved here on the backend.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 mt-2">
                {sosDrafts.slice(0, 4).map((draft) => (
                  <li key={draft.id} className="py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-gray-900 capitalize">
                        {draft.situation} SOS
                      </span>
                      <span className="font-mono text-gray-500 tabular-nums">
                        {new Date(draft.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    {draft.landmark && (
                      <p className="text-xs text-gray-500 mt-0.5 truncate">
                        Spot: {draft.landmark}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Safety Instructions & Emergency Guidelines */}
          <section
            aria-labelledby="safety-guidelines-heading"
            className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <ShieldCheck className="w-4 h-4 text-red-600" aria-hidden="true" />
              <h2
                id="safety-guidelines-heading"
                className="font-display text-lg font-bold text-gray-900"
              >
                Safety Instructions &amp; Guidelines
              </h2>
            </div>

            <ol className="mt-4 space-y-4">
              {options.safetyGuidelines.map((item) => (
                <li key={item.number} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-red-600 tabular-nums mt-0.5 shrink-0">
                    {item.number}.
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{item.title}</h3>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
