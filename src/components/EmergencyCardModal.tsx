import React, { useEffect } from 'react';
import { X, Download, Phone, ShieldAlert, HeartPulse, MapPin } from 'lucide-react';
import { HelplineOption, LocationState, SafetyProfile, TrustedContact } from '../types/sos';
import { formatTelHref } from '../utils/sosHelpers';

interface EmergencyCardModalProps {
  isOpen: boolean;
  profile: SafetyProfile;
  contacts: TrustedContact[];
  location: LocationState;
  helplines: HelplineOption[];
  onClose: () => void;
  onDownloadSuccess: () => void;
}

export function EmergencyCardModal({
  isOpen,
  profile,
  contacts,
  location,
  helplines,
  onClose,
  onDownloadSuccess,
}: EmergencyCardModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const topTwo = contacts.slice(0, 2);

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top Red Emergency Header
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 0, canvas.width, 280);

    ctx.fillStyle = '#FEE2E2';
    ctx.font = '600 30px sans-serif';
    ctx.fillText('CAMPUSSOS · STUDENT EMERGENCY ID', 72, 92);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 62px sans-serif';
    ctx.fillText('EMERGENCY CONTACT CARD', 72, 175);

    ctx.fillStyle = '#FECACA';
    ctx.font = '500 30px sans-serif';
    ctx.fillText('If found or if I need help, please call Priority 1 below.', 72, 232);

    // Student Identity
    let y = 370;
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('STUDENT NAME', 72, y);

    y += 56;
    ctx.fillStyle = '#111827';
    ctx.font = '700 48px sans-serif';
    ctx.fillText(profile.displayName.trim() || 'Campus Student', 72, y);

    if (profile.campusName.trim()) {
      y += 46;
      ctx.fillStyle = '#4B5563';
      ctx.font = '500 32px sans-serif';
      ctx.fillText(profile.campusName.trim(), 72, y);
    }

    // Medical & Blood Group Box
    y += 60;
    ctx.fillStyle = '#F9FAFB';
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 3;
    ctx.fillRect(72, y, 936, 170);
    ctx.strokeRect(72, y, 936, 170);

    ctx.fillStyle = '#DC2626';
    ctx.font = '700 26px sans-serif';
    ctx.fillText('MEDICAL & BLOOD GROUP', 108, y + 52);

    ctx.fillStyle = '#111827';
    ctx.font = '700 36px sans-serif';
    const blood = profile.bloodGroup?.trim() || 'Not specified';
    ctx.fillText(`Blood Group: ${blood}`, 108, y + 105);

    ctx.fillStyle = '#4B5563';
    ctx.font = '500 26px sans-serif';
    const note = profile.medicalNote?.trim() || 'No medical notes recorded';
    ctx.fillText(note.slice(0, 58), 108, y + 145);

    // Priority Contacts
    y += 245;
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('TRUSTED CONTACTS TO CALL', 72, y);

    y += 30;
    if (topTwo.length === 0) {
      ctx.fillStyle = '#4B5563';
      ctx.font = '500 32px sans-serif';
      ctx.fillText('No trusted contacts configured yet.', 72, y + 60);
    } else {
      topTwo.forEach((contact, idx) => {
        const boxY = y + idx * 175;
        ctx.fillStyle = idx === 0 ? '#FEF2F2' : '#F9FAFB';
        ctx.strokeStyle = idx === 0 ? '#FECACA' : '#E5E7EB';
        ctx.lineWidth = 3;
        ctx.fillRect(72, boxY, 936, 150);
        ctx.strokeRect(72, boxY, 936, 150);

        ctx.fillStyle = idx === 0 ? '#DC2626' : '#374151';
        ctx.font = '700 24px sans-serif';
        ctx.fillText(`PRIORITY ${contact.priority} · ${(contact.relation || 'Contact').toUpperCase()}`, 108, boxY + 46);

        ctx.fillStyle = '#111827';
        ctx.font = '700 38px sans-serif';
        ctx.fillText(contact.name, 108, boxY + 95);

        ctx.fillStyle = '#111827';
        ctx.font = '700 34px monospace';
        ctx.fillText(contact.phone, 108, boxY + 132);
      });
    }

    // Bottom Helpline Strip
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 1340, canvas.width, 140);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 30px sans-serif';
    const helplineLine =
      helplines.length > 0
        ? helplines
            .slice(0, 3)
            .map((h) => `${h.label}: ${h.number}`)
            .join('   ·   ')
        : 'National Emergency: 112   ·   Ambulance: 108';
    ctx.fillText(helplineLine, 72, 1422);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campus-emergency-id-card.png';
    link.click();
    onDownloadSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        {/* High-Visibility Emergency Header */}
        <div className="bg-red-600 text-white p-5 sm:p-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-7 h-7 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-red-100">
                High-Visibility Help &amp; Lockscreen Card
              </p>
              <h2 id="emergency-card-title" className="font-display text-xl sm:text-2xl font-extrabold mt-0.5">
                NEED HELP — PLEASE CALL
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency card"
            className="p-1.5 rounded-lg text-red-100 hover:text-white hover:bg-red-700 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200">
            <div>
              <p className="text-xs text-gray-500 font-medium">Student Name</p>
              <p className="font-display text-xl font-bold text-gray-900 mt-0.5">
                {profile.displayName.trim() || 'Campus Student (Set name in Setup)'}
              </p>
              {profile.campusName.trim() && (
                <p className="text-xs text-gray-600 mt-0.5">{profile.campusName.trim()}</p>
              )}
            </div>

            {(profile.bloodGroup?.trim() || profile.medicalNote?.trim()) && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 shrink-0">
                <div className="flex items-center gap-1.5 text-red-700 text-xs font-semibold">
                  <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Blood: {profile.bloodGroup?.trim() || 'N/A'}</span>
                </div>
                {profile.medicalNote?.trim() && (
                  <p className="text-xs text-gray-700 mt-1 max-w-[200px]">
                    {profile.medicalNote.trim()}
                  </p>
                )}
              </div>
            )}
          </div>

          {location.landmark.trim() && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700">
              <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold text-gray-900">Current Campus Spot: </span>
                <span>{location.landmark.trim()}</span>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2.5">
              Priority Emergency Contacts
            </p>
            {topTwo.length === 0 ? (
              <p className="text-sm text-gray-600">
                No trusted contacts added yet. Add contacts in Trusted Contacts.
              </p>
            ) : (
              <div className="space-y-2.5">
                {topTwo.map((contact, idx) => (
                  <div
                    key={contact.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      idx === 0 ? 'bg-red-50/60 border-red-200' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-gray-600">
                        Priority {contact.priority} · {contact.relation || 'Contact'}
                      </p>
                      <p className="font-display text-base font-bold text-gray-900">
                        {contact.name}
                      </p>
                      <p className="font-mono text-sm font-semibold text-gray-800 tabular-nums">
                        {contact.phone}
                      </p>
                    </div>
                    <a
                      href={formatTelHref(contact.phone)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:px-6 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <p className="text-xs text-gray-500">
            Save as a PNG to set on your phone lockscreen.
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Lockscreen Card</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
