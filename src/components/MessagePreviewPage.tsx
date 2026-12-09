import React, { useEffect, useState } from 'react';
import {
  Copy,
  Share2,
  MapPin,
  RotateCcw,
  Save,
  MessageSquare,
  RefreshCw,
  Info,
  HeartPulse,
  Smartphone,
  FileText,
} from 'lucide-react';
import {
  FrontendOptionsCatalog,
  LocationState,
  SafetyProfile,
  SosSituation,
  TrustedContact,
} from '../types/sos';
import { buildEmergencyMessage } from '../utils/sosHelpers';

interface MessagePreviewPageProps {
  options: FrontendOptionsCatalog;
  profile: SafetyProfile;
  contacts: TrustedContact[];
  location: LocationState;
  includeLocation: boolean;
  includeMedical: boolean;
  situation: SosSituation;
  onSituationChange: (situation: SosSituation) => void;
  onToggleIncludeLocation: (value: boolean) => void;
  onToggleIncludeMedical: (value: boolean) => void;
  onSaveCustomMessage: (message: string) => void;
  onDetectLocation: () => void;
  onCopyMessage: (finalText: string) => void;
  onRequestShareConfirm: (finalText: string) => void;
  onRequestSmsConfirm: (contact: TrustedContact, finalText: string) => void;
}

export function MessagePreviewPage({
  options,
  profile,
  contacts,
  location,
  includeLocation,
  includeMedical,
  situation,
  onSituationChange,
  onToggleIncludeLocation,
  onToggleIncludeMedical,
  onSaveCustomMessage,
  onDetectLocation,
  onCopyMessage,
  onRequestShareConfirm,
  onRequestSmsConfirm,
}: MessagePreviewPageProps) {
  const [messageDraft, setMessageDraft] = useState(profile.customMessage);
  const [selectedContactId, setSelectedContactId] = useState<string>(contacts[0]?.id ?? '');
  const [previewMode, setPreviewMode] = useState<'bubble' | 'raw'>('bubble');
  const [messageError, setMessageError] = useState<string | null>(null);

  useEffect(() => {
    setMessageDraft(profile.customMessage);
  }, [profile.customMessage]);

  useEffect(() => {
    if (contacts.length > 0 && !contacts.some((c) => c.id === selectedContactId)) {
      setSelectedContactId(contacts[0].id);
    }
  }, [contacts, selectedContactId]);

  const hasMedicalInfo = Boolean(profile.bloodGroup?.trim() || profile.medicalNote?.trim());

  const finalMessage = buildEmergencyMessage({
    profile,
    location,
    includeLocation,
    situation,
    situationPresets: options.situationPresets,
    includeMedical: includeMedical && hasMedicalInfo,
    messageOverride: messageDraft,
  });

  const selectedContact = contacts.find((c) => c.id === selectedContactId) ?? contacts[0] ?? null;

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = messageDraft.trim();
    if (!trimmed) {
      setMessageError('Emergency message cannot be empty.');
      return;
    }
    if (trimmed.length < 10) {
      setMessageError('Please write a clear message of at least 10 characters.');
      return;
    }
    setMessageError(null);
    onSaveCustomMessage(trimmed);
  };

  const handleResetDefault = () => {
    setMessageDraft(options.defaultSosMessage);
    setMessageError(null);
    onSaveCustomMessage(options.defaultSosMessage);
  };

  const appendSnippet = (snippet: string) => {
    setMessageDraft((prev) => {
      if (prev.includes(snippet)) return prev;
      return prev.trim() ? `${prev.trim()} ${snippet}` : snippet;
    });
    setMessageError(null);
  };

  const handleActionWithValidation = (action: () => void) => {
    if (!messageDraft.trim()) {
      setMessageError('Please write an emergency message before copying or sharing.');
      return;
    }
    setMessageError(null);
    action();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          Message Preview
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Edit your SOS message, tailor the situation, preview how it looks on a phone, and confirm before sharing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Message Editor & Options */}
        <section
          aria-labelledby="message-editor-heading"
          className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-100">
            <h2 id="message-editor-heading" className="font-display text-lg font-bold text-gray-900">
              Customize SOS Message
            </h2>
            <button
              type="button"
              onClick={handleResetDefault}
              className="text-xs font-semibold text-gray-600 hover:text-gray-900 inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Default</span>
            </button>
          </div>

          {/* Situation Context Switcher */}
          <div>
            <span className="block text-xs font-semibold text-gray-700 mb-2">
              Situation Context
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-xl">
              {options.situationPresets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSituationChange(item.id)}
                  className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    situation === item.id
                      ? 'bg-white text-red-600 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSaveTemplate} className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="sos-message-editor" className="text-xs font-semibold text-gray-700">
                  Emergency Message Body <span className="text-red-600">*</span>
                </label>
                <span className="font-mono text-xs text-gray-500 tabular-nums">
                  {messageDraft.length} chars
                </span>
              </div>
              <textarea
                id="sos-message-editor"
                rows={4}
                value={messageDraft}
                onChange={(e) => {
                  setMessageDraft(e.target.value);
                  if (messageError) setMessageError(null);
                }}
                placeholder="Write your emergency alert message..."
                aria-invalid={Boolean(messageError)}
                aria-describedby={messageError ? 'sos-message-error' : undefined}
                className={`w-full p-3.5 rounded-xl border text-sm text-gray-900 leading-relaxed placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  messageError
                    ? 'border-red-500 focus:ring-red-600'
                    : 'border-gray-300 focus:ring-red-600 focus:border-red-600'
                }`}
              />
              {messageError && (
                <p id="sos-message-error" className="text-xs font-medium text-red-600 mt-1.5">
                  {messageError}
                </p>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {options.quickMessageSnippets.map((snippet) => (
                  <button
                    key={snippet.label}
                    type="button"
                    onClick={() => appendSnippet(snippet.text)}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-medium text-gray-700 transition-colors"
                  >
                    {snippet.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save as Default Template</span>
            </button>
          </form>

          {/* Include Location & Medical Toggles */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <label className="flex items-start justify-between gap-4 cursor-pointer p-3.5 rounded-xl bg-gray-50 border border-gray-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-gray-900">
                    Include current location in message
                  </span>
                  <span className="block text-xs text-gray-600 mt-0.5 leading-relaxed">
                    Appends your campus landmark and GPS map link when available.
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeLocation}
                onChange={(e) => onToggleIncludeLocation(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-red-600 rounded cursor-pointer shrink-0"
              />
            </label>

            {hasMedicalInfo && (
              <label className="flex items-start justify-between gap-4 cursor-pointer p-3.5 rounded-xl bg-gray-50 border border-gray-200">
                <div className="flex items-start gap-3">
                  <HeartPulse className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="block text-sm font-semibold text-gray-900">
                      Include blood group &amp; medical note
                    </span>
                    <span className="block text-xs text-gray-600 mt-0.5">
                      {profile.bloodGroup ? `Blood: ${profile.bloodGroup}` : ''}
                      {profile.bloodGroup && profile.medicalNote ? ' · ' : ''}
                      {profile.medicalNote || ''}
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeMedical}
                  onChange={(e) => onToggleIncludeMedical(e.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-red-600 rounded cursor-pointer shrink-0"
                />
              </label>
            )}

            {includeLocation && (
              <div className="flex items-center justify-between gap-3 px-1">
                <p className="text-xs text-gray-600">
                  {location.latitude !== null && location.longitude !== null ? (
                    <span className="font-mono tabular-nums">
                      GPS: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                    </span>
                  ) : (
                    <span>GPS coordinates not detected yet</span>
                  )}
                  {location.landmark.trim() ? ` · Landmark: ${location.landmark.trim()}` : ''}
                </p>
                <button
                  type="button"
                  onClick={onDetectLocation}
                  disabled={location.status === 'locating'}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[36px] px-2"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${location.status === 'locating' ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{location.status === 'locating' ? 'Locating...' : 'Refresh GPS'}</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right: Live Phone Bubble / Raw Text Preview & Confirmation Actions */}
        <section
          aria-labelledby="final-preview-heading"
          className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
            <div>
              <h2 id="final-preview-heading" className="font-display text-lg font-bold text-gray-900">
                Final Emergency Draft
              </h2>
              <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                {finalMessage.length} characters ready
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl">
              <button
                type="button"
                onClick={() => setPreviewMode('bubble')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  previewMode === 'bubble'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Phone View</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('raw')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  previewMode === 'raw'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Plain Text</span>
              </button>
            </div>
          </div>

          {previewMode === 'bubble' ? (
            <div className="rounded-2xl bg-gray-100 border border-gray-200 p-4">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 text-xs text-gray-600">
                <span className="font-semibold text-gray-900">
                  To: {selectedContact ? `${selectedContact.name} (${selectedContact.relation})` : 'Trusted Contact'}
                </span>
                <span className="font-mono text-[11px] tabular-nums">SMS / Chat Preview</span>
              </div>
              <div className="flex justify-end">
                <div className="max-w-[92%] rounded-2xl rounded-br-sm bg-red-600 text-white p-4 shadow-xs">
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed">
                    {finalMessage}
                  </pre>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-5 rounded-xl bg-gray-50 border border-gray-200">
              <pre className="whitespace-pre-wrap font-sans text-sm text-gray-900 leading-relaxed">
                {finalMessage}
              </pre>
            </div>
          )}

          {/* Recipient Selector for Direct SMS Draft */}
          {contacts.length > 0 && (
            <div>
              <label htmlFor="sms-recipient-select" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Recipient for Direct SMS Draft
              </label>
              <select
                id="sms-recipient-select"
                value={selectedContact?.id ?? ''}
                onChange={(e) => setSelectedContactId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
              >
                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    Priority {contact.priority} — {contact.name} ({contact.phone})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleActionWithValidation(() => onCopyMessage(finalMessage))}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copy Message</span>
            </button>

            <button
              type="button"
              onClick={() => handleActionWithValidation(() => onRequestShareConfirm(finalMessage))}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Share Message</span>
            </button>

            {selectedContact && (
              <button
                type="button"
                onClick={() =>
                  handleActionWithValidation(() => onRequestSmsConfirm(selectedContact, finalMessage))
                }
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-900 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 text-gray-700" aria-hidden="true" />
                <span>Send via SMS App</span>
              </button>
            )}
          </div>

          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 leading-relaxed">
            <Info className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Sharing or SMS actions require your confirmation first and open your own device&rsquo;s
              messaging or share sheet. Nothing is sent silently in the background.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
