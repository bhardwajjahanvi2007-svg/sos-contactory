import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { ConfirmModal } from './components/ConfirmModal';
import { EmergencyCardModal } from './components/EmergencyCardModal';
import { UniversityHomePage } from './components/UniversityHomePage';
import { SosHomePage } from './components/SosHomePage';
import { TrustedContactsPage } from './components/TrustedContactsPage';
import { MessagePreviewPage } from './components/MessagePreviewPage';
import { SafetySetupPage } from './components/SafetySetupPage';
import {
  FrontendOptionsCatalog,
  LocationState,
  PageId,
  SafeWalkState,
  SafetyProfile,
  SosDraftRecord,
  SosSituation,
  ToastMessage,
  TrustedContact,
  UniversityInquiry,
  UniversityVisitType,
} from './types/sos';
import { safetyAudio } from './utils/audioAlert';
import { apiClient } from './utils/apiClient';
import {
  DEFAULT_PROFILE,
  FALLBACK_OPTIONS_CATALOG,
  INITIAL_SAMPLE_CONTACTS,
  buildEmergencyMessage,
  clearAllStoredData,
  copyTextToClipboard,
  formatSmsHref,
  loadStoredContacts,
  loadStoredLandmark,
  loadStoredProfile,
  saveStoredContacts,
  saveStoredLandmark,
  saveStoredProfile,
} from './utils/sosHelpers';

type PendingConfirm =
  | { type: 'sos' }
  | { type: 'deleteContact'; contact: TrustedContact }
  | { type: 'shareMessage'; messageText: string }
  | { type: 'smsContact'; contact: TrustedContact; messageText: string }
  | { type: 'resetAll' }
  | null;

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('university');
  const [options, setOptions] = useState<FrontendOptionsCatalog>(FALLBACK_OPTIONS_CATALOG);
  const [profile, setProfile] = useState<SafetyProfile>(() => loadStoredProfile());
  const [contacts, setContacts] = useState<TrustedContact[]>(() => loadStoredContacts());
  const [location, setLocation] = useState<LocationState>(() => ({
    status: 'idle',
    latitude: null,
    longitude: null,
    accuracy: null,
    updatedAt: null,
    landmark: loadStoredLandmark(),
    errorMessage: null,
  }));
  const [includeLocation, setIncludeLocation] = useState<boolean>(
    () => loadStoredProfile().locationPreference !== 'manual_only'
  );
  const [includeMedical, setIncludeMedical] = useState<boolean>(true);
  const [situation, setSituation] = useState<SosSituation>('general');
  const [alarmActive, setAlarmActive] = useState(false);
  const [emergencyCardOpen, setEmergencyCardOpen] = useState(false);
  const [safeWalk, setSafeWalk] = useState<SafeWalkState>({
    status: 'idle',
    durationMinutes: 10,
    destination: '',
    endsAt: null,
  });
  const [sosDrafts, setSosDrafts] = useState<SosDraftRecord[]>([]);
  const [universityInquiries, setUniversityInquiries] = useState<UniversityInquiry[]>([]);
  const [sosDraftReady, setSosDraftReady] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, title, description }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  // Hydrate all frontend options + saved user inputs from backend on startup
  useEffect(() => {
    let active = true;
    apiClient
      .getState()
      .then(({ options: serverOptions, data }) => {
        if (!active) return;
        setOptions(serverOptions);
        setProfile(data.profile);
        setContacts(data.contacts);
        setLocation(data.location);
        setSafeWalk(data.safeWalk);
        setSituation(data.situation);
        setIncludeLocation(data.includeLocation);
        setIncludeMedical(data.includeMedical);
        setSosDrafts(data.sosDrafts);
        setUniversityInquiries(data.universityInquiries ?? []);

        saveStoredProfile(data.profile);
        saveStoredContacts(data.contacts);
        saveStoredLandmark(data.location.landmark);
      })
      .catch(() => {
        // Resilient fallback to cached localStorage + fallback options catalog
      });

    return () => {
      active = false;
    };
  }, []);

  // Stop audio alarm if component unmounts
  useEffect(() => {
    return () => {
      safetyAudio.stopAlarm();
    };
  }, []);

  // Safe Walk expiration monitor
  useEffect(() => {
    if (safeWalk.status !== 'running' || !safeWalk.endsAt) return;

    const msLeft = Math.max(0, safeWalk.endsAt - Date.now());
    const timeoutId = window.setTimeout(() => {
      const expiredState: SafeWalkState = {
        ...safeWalk,
        status: 'expired',
        endsAt: null,
      };
      setSafeWalk(expiredState);
      void apiClient.saveSafeWalk(expiredState).catch(() => {});
      safetyAudio.playCheckInChime();
      addToast(
        'error',
        'Safe Walk Timer Finished',
        'Please confirm you arrived safely or prepare your SOS draft.'
      );
    }, msLeft);

    return () => window.clearTimeout(timeoutId);
  }, [safeWalk, addToast]);

  // Keep localStorage cache synchronized
  useEffect(() => {
    saveStoredProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveStoredContacts(contacts);
  }, [contacts]);

  const hasMedicalInfo = Boolean(profile.bloodGroup?.trim() || profile.medicalNote?.trim());

  const draftMessage = useMemo(
    () =>
      buildEmergencyMessage({
        profile,
        location,
        includeLocation,
        situation,
        situationPresets: options.situationPresets,
        includeMedical: includeMedical && hasMedicalInfo,
      }),
    [profile, location, includeLocation, includeMedical, hasMedicalInfo, situation, options.situationPresets]
  );

  const handleSituationChange = useCallback(
    (nextSituation: SosSituation) => {
      setSituation(nextSituation);
      void apiClient.savePreferences({ situation: nextSituation }).catch(() => {
        addToast('error', 'Sync notice', 'Could not save situation preference to server.');
      });
    },
    [addToast]
  );

  const handleToggleIncludeLocation = useCallback(
    (nextValue: boolean) => {
      setIncludeLocation(nextValue);
      void apiClient.savePreferences({ includeLocation: nextValue }).catch(() => {
        addToast('error', 'Sync notice', 'Could not save location toggle to server.');
      });
    },
    [addToast]
  );

  const handleToggleIncludeMedical = useCallback(
    (nextValue: boolean) => {
      setIncludeMedical(nextValue);
      void apiClient.savePreferences({ includeMedical: nextValue }).catch(() => {
        addToast('error', 'Sync notice', 'Could not save medical toggle to server.');
      });
    },
    [addToast]
  );

  const handleToggleAlarm = useCallback(() => {
    if (alarmActive) {
      safetyAudio.stopAlarm();
      setAlarmActive(false);
      addToast('info', 'Attention tone stopped');
    } else {
      const started = safetyAudio.startAlarm();
      if (started) {
        setAlarmActive(true);
        addToast('info', 'Attention tone playing', 'Tap "Stop Alert Tone" anytime to silence.');
      } else {
        addToast('error', 'Audio unavailable', 'Browser audio playback could not be started.');
      }
    }
  }, [alarmActive, addToast]);

  const handleStartSafeWalk = useCallback(
    async (durationMinutes: number, destination: string) => {
      const nextWalk: SafeWalkState = {
        status: 'running',
        durationMinutes,
        destination,
        endsAt: Date.now() + durationMinutes * 60 * 1000,
      };
      setSafeWalk(nextWalk);
      try {
        const res = await apiClient.saveSafeWalk(nextWalk);
        setSafeWalk(res.safeWalk);
        addToast(
          'success',
          `Safe Walk started (${durationMinutes}m)`,
          `Check-in reminder saved for walking to ${destination}.`
        );
      } catch (err) {
        addToast('error', 'Could not save timer to server', (err as Error).message);
      }
    },
    [addToast]
  );

  const handleMarkSafeWalkComplete = useCallback(async () => {
    const nextWalk: SafeWalkState = {
      ...safeWalk,
      status: 'idle',
      endsAt: null,
    };
    setSafeWalk(nextWalk);
    try {
      await apiClient.saveSafeWalk(nextWalk);
      addToast('success', 'Marked as arrived safely', 'Your Safe Walk check-in timer has been cleared.');
    } catch (err) {
      addToast('error', 'Could not update timer on server', (err as Error).message);
    }
  }, [safeWalk, addToast]);

  const handleDetectLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      const nextLoc: LocationState = {
        ...location,
        status: 'error',
        errorMessage: 'Geolocation is not supported by this browser. Use campus landmark input.',
      };
      setLocation(nextLoc);
      void apiClient.saveLocation(nextLoc).catch(() => {});
      addToast('error', 'Location unavailable', 'Your browser does not support GPS geolocation.');
      return;
    }

    setLocation((prev) => ({ ...prev, status: 'locating', errorMessage: null }));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const updatedAt = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        const nextLoc: LocationState = {
          status: 'ready',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          updatedAt,
          landmark: location.landmark,
          errorMessage: null,
        };
        setLocation(nextLoc);
        void apiClient
          .saveLocation(nextLoc)
          .then((res) => setLocation(res.location))
          .catch(() => {});
        addToast('success', 'Location saved', 'GPS coordinates saved and ready for your SOS draft.');
      },
      (err) => {
        let message = 'Unable to retrieve your location. Enter your campus landmark manually.';
        if (err.code === err.PERMISSION_DENIED) {
          message = 'Location permission denied. You can still type your campus landmark below.';
        } else if (err.code === err.TIMEOUT) {
          message = 'Location request timed out. Please try again or type your campus landmark.';
        }
        const errLoc: LocationState = {
          ...location,
          status: 'error',
          errorMessage: message,
        };
        setLocation(errLoc);
        void apiClient.saveLocation(errLoc).catch(() => {});
        addToast('error', 'Could not detect GPS', message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [location, addToast]);

  const handleLandmarkChange = useCallback(
    async (value: string) => {
      const nextLoc: LocationState = { ...location, landmark: value };
      setLocation(nextLoc);
      saveStoredLandmark(value);
      try {
        const res = await apiClient.saveLocation(nextLoc);
        setLocation(res.location);
        addToast('success', 'Campus landmark saved', value.trim() || 'Landmark cleared.');
      } catch (err) {
        addToast('error', 'Could not save landmark', (err as Error).message);
      }
    },
    [location, addToast]
  );

  const handleCopyText = useCallback(
    async (text: string) => {
      const ok = await copyTextToClipboard(text);
      if (ok) {
        addToast('success', 'SOS message copied', 'Paste it into WhatsApp, SMS, or any chat app.');
      } else {
        addToast('error', 'Copy failed', 'Please select and copy the message text manually.');
      }
    },
    [addToast]
  );

  const handleAddContact = useCallback(
    async (newContact: Omit<TrustedContact, 'id'>) => {
      try {
        const res = await apiClient.addContact(newContact);
        setContacts(res.contacts);
        addToast(
          'success',
          'Trusted contact saved',
          `${res.contact.name} saved at Priority ${res.contact.priority}.`
        );
      } catch (err) {
        addToast('error', 'Failed to save contact', (err as Error).message);
      }
    },
    [addToast]
  );

  const handleUpdateContact = useCallback(
    async (updated: TrustedContact) => {
      try {
        const res = await apiClient.updateContact(updated);
        setContacts(res.contacts);
        addToast('success', 'Contact updated', `${updated.name}'s details have been saved.`);
      } catch (err) {
        addToast('error', 'Failed to update contact', (err as Error).message);
      }
    },
    [addToast]
  );

  const handleMovePriority = useCallback(
    async (id: string, direction: 'up' | 'down') => {
      const sorted = [...contacts].sort((a, b) => a.priority - b.priority);
      const index = sorted.findIndex((c) => c.id === id);
      if (index === -1) return;
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= sorted.length) return;

      const reordered = [...sorted];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(swapIndex, 0, moved);
      const optimistic = reordered.map((c, idx) => ({ ...c, priority: idx + 1 }));
      setContacts(optimistic);

      try {
        const res = await apiClient.reorderContacts(optimistic.map((c) => c.id));
        setContacts(res.contacts);
        addToast('info', 'Priority saved', 'Trusted contact order has been updated.');
      } catch (err) {
        addToast('error', 'Failed to reorder contacts', (err as Error).message);
      }
    },
    [contacts, addToast]
  );

  const handleSaveProfile = useCallback(
    async (updated: SafetyProfile) => {
      try {
        const res = await apiClient.saveProfile(updated);
        setProfile(res.profile);
        setIncludeLocation(res.includeLocation);
        addToast(
          'success',
          'Safety setup saved',
          'Your profile, medical card, and preferences are saved on the backend.'
        );
      } catch (err) {
        addToast('error', 'Failed to save setup', (err as Error).message);
      }
    },
    [addToast]
  );

  const handleSaveCustomMessage = useCallback(
    async (message: string) => {
      const nextProfile: SafetyProfile = { ...profile, customMessage: message };
      try {
        const res = await apiClient.saveProfile(nextProfile);
        setProfile(res.profile);
        addToast('success', 'Message template saved', 'Your SOS message preview is saved.');
      } catch (err) {
        addToast('error', 'Failed to save message', (err as Error).message);
      }
    },
    [profile, addToast]
  );

  const handleClearSosDrafts = useCallback(async () => {
    try {
      const res = await apiClient.clearSosDrafts();
      setSosDrafts(res.sosDrafts);
      addToast('info', 'SOS draft log cleared', 'Saved draft history was cleared from the backend.');
    } catch (err) {
      addToast('error', 'Failed to clear draft log', (err as Error).message);
    }
  }, [addToast]);

  const handleSubmitUniversityInquiry = useCallback(
    async (input: {
      fullName: string;
      email: string;
      phone: string;
      program: string;
      visitType: UniversityVisitType;
      notes: string;
    }): Promise<boolean> => {
      try {
        const res = await apiClient.submitUniversityInquiry(input);
        setUniversityInquiries(res.universityInquiries);
        addToast(
          'success',
          'Campus inquiry submitted',
          `Recorded inquiry for ${res.inquiry.program}.`
        );
        return true;
      } catch (err) {
        addToast('error', 'Could not save inquiry', (err as Error).message);
        return false;
      }
    },
    [addToast]
  );

  const handleDeleteUniversityInquiry = useCallback(
    async (id: string) => {
      try {
        const res = await apiClient.deleteUniversityInquiry(id);
        setUniversityInquiries(res.universityInquiries);
        addToast('info', 'Inquiry removed', 'Campus inquiry was deleted from records.');
      } catch (err) {
        addToast('error', 'Could not delete inquiry', (err as Error).message);
      }
    },
    [addToast]
  );

  const handleConfirmAction = async () => {
    if (!pendingConfirm) return;
    const action = pendingConfirm;
    setPendingConfirm(null);

    if (action.type === 'sos') {
      setCurrentPage('home');
      setSosDraftReady(true);
      try {
        const res = await apiClient.recordSosDraft({
          situation,
          landmark: location.landmark,
          messageText: draftMessage,
        });
        setSosDrafts(res.sosDrafts);
      } catch {
        // Draft remains usable even if log call fails
      }
      addToast(
        'success',
        'SOS draft prepared & logged',
        'Use Copy, Share, or Call below to contact your trusted people.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action.type === 'deleteContact') {
      try {
        const res = await apiClient.deleteContact(action.contact.id);
        setContacts(res.contacts);
        addToast('success', 'Contact removed', `${action.contact.name} was deleted.`);
      } catch (err) {
        addToast('error', 'Failed to delete contact', (err as Error).message);
      }
      return;
    }

    if (action.type === 'shareMessage') {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'CampusSOS Emergency Message',
            text: action.messageText,
          });
          addToast('success', 'Share dialog opened', 'Complete sending in your selected app.');
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            addToast('info', 'Share cancelled', 'Your message draft is still ready.');
            return;
          }
        }
      }
      const copied = await copyTextToClipboard(action.messageText);
      if (copied) {
        addToast(
          'info',
          'Copied for sharing',
          'Device share sheet is unavailable here, so the SOS message was copied to your clipboard.'
        );
      } else {
        addToast('error', 'Share unavailable', 'Please copy the message text manually.');
      }
      return;
    }

    if (action.type === 'smsContact') {
      const href = formatSmsHref(action.contact.phone, action.messageText);
      window.location.href = href;
      addToast(
        'info',
        `Opening SMS draft for ${action.contact.name}`,
        'Confirm and send the message inside your phone messaging app.'
      );
      return;
    }

    if (action.type === 'resetAll') {
      clearAllStoredData();
      safetyAudio.stopAlarm();
      setAlarmActive(false);
      try {
        const res = await apiClient.resetAll();
        setProfile(res.data.profile);
        setContacts(res.data.contacts);
        setLocation(res.data.location);
        setSafeWalk(res.data.safeWalk);
        setSituation(res.data.situation);
        setIncludeLocation(res.data.includeLocation);
        setIncludeMedical(res.data.includeMedical);
        setSosDrafts(res.data.sosDrafts);
        setUniversityInquiries(res.data.universityInquiries ?? []);
        setSosDraftReady(false);
        addToast('info', 'Safety data reset', 'All settings were restored to defaults.');
      } catch {
        setProfile(DEFAULT_PROFILE);
        setContacts(INITIAL_SAMPLE_CONTACTS);
        setLocation({
          status: 'idle',
          latitude: null,
          longitude: null,
          accuracy: null,
          updatedAt: null,
          landmark: '',
          errorMessage: null,
        });
        setSafeWalk({
          status: 'idle',
          durationMinutes: 10,
          destination: '',
          endsAt: null,
        });
        setSituation('general');
        setIncludeLocation(true);
        setIncludeMedical(true);
        setSosDrafts([]);
        setUniversityInquiries([]);
        setSosDraftReady(false);
        addToast('info', 'Local safety data reset', 'Settings were restored to defaults.');
      }
    }
  };

  const modalProps = (() => {
    if (!pendingConfirm) return null;

    if (pendingConfirm.type === 'sos') {
      return {
        title: 'Confirm SOS Emergency Draft?',
        description:
          'This will prepare your emergency SOS message draft with your current location details for you to copy, share, or send.',
        details:
          'Important: CampusSOS does NOT automatically dispatch police, campus security, or send silent SMS messages. You remain in control of placing calls or sending the drafted message.',
        confirmLabel: 'Confirm & Prepare SOS Draft',
        variant: 'danger' as const,
      };
    }

    if (pendingConfirm.type === 'deleteContact') {
      return {
        title: `Remove ${pendingConfirm.contact.name}?`,
        description:
          'This contact will be removed from your Quick Contact Panel and Trusted Contacts list.',
        confirmLabel: 'Delete Contact',
        variant: 'danger' as const,
      };
    }

    if (pendingConfirm.type === 'shareMessage') {
      return {
        title: 'Confirm Before Sharing SOS Message',
        description:
          'Review your message before opening your device share options. You will select the recipient app and confirm sending on your device.',
        details: pendingConfirm.messageText,
        confirmLabel: 'Proceed to Share',
        variant: 'neutral' as const,
      };
    }

    if (pendingConfirm.type === 'smsContact') {
      return {
        title: `Prepare SMS to ${pendingConfirm.contact.name}?`,
        description: `This opens your device messaging app with your SOS message pre-filled for ${pendingConfirm.contact.phone}. You will tap Send inside your SMS app.`,
        details: pendingConfirm.messageText,
        confirmLabel: 'Open SMS App',
        variant: 'neutral' as const,
      };
    }

    if (pendingConfirm.type === 'resetAll') {
      return {
        title: 'Reset All Safety Data?',
        description:
          'This clears your saved display name, medical card info, custom SOS message, campus landmark, draft history, and custom contacts from the backend.',
        confirmLabel: 'Reset Everything',
        variant: 'danger' as const,
      };
    }

    return null;
  })();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-gray-900">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickSosTrigger={() => setPendingConfirm({ type: 'sos' })}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {currentPage === 'university' && (
          <UniversityHomePage
            options={options}
            profile={profile}
            contacts={contacts}
            location={location}
            inquiries={universityInquiries}
            onNavigate={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenEmergencyCard={() => setEmergencyCardOpen(true)}
            onSubmitInquiry={handleSubmitUniversityInquiry}
            onDeleteInquiry={handleDeleteUniversityInquiry}
          />
        )}

        {currentPage === 'home' && (
          <SosHomePage
            options={options}
            profile={profile}
            contacts={contacts}
            location={location}
            draftMessage={draftMessage}
            sosDraftReady={sosDraftReady}
            situation={situation}
            alarmActive={alarmActive}
            safeWalk={safeWalk}
            onSituationChange={handleSituationChange}
            onToggleAlarm={handleToggleAlarm}
            onOpenEmergencyCard={() => setEmergencyCardOpen(true)}
            onStartSafeWalk={handleStartSafeWalk}
            onMarkSafeWalkComplete={handleMarkSafeWalkComplete}
            onRequestSosConfirm={() => setPendingConfirm({ type: 'sos' })}
            onDismissSosDraft={() => setSosDraftReady(false)}
            onDetectLocation={handleDetectLocation}
            onLandmarkChange={handleLandmarkChange}
            onCopyDraft={() => handleCopyText(draftMessage)}
            onRequestShareConfirm={() =>
              setPendingConfirm({ type: 'shareMessage', messageText: draftMessage })
            }
            onRequestSmsConfirm={(contact) =>
              setPendingConfirm({
                type: 'smsContact',
                contact,
                messageText: draftMessage,
              })
            }
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage === 'contacts' && (
          <TrustedContactsPage
            contacts={contacts}
            relationSuggestions={options.relationSuggestions}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
            onRequestDeleteContact={(contact) =>
              setPendingConfirm({ type: 'deleteContact', contact })
            }
            onMovePriority={handleMovePriority}
          />
        )}

        {currentPage === 'preview' && (
          <MessagePreviewPage
            options={options}
            profile={profile}
            contacts={contacts}
            location={location}
            includeLocation={includeLocation}
            includeMedical={includeMedical}
            situation={situation}
            onSituationChange={handleSituationChange}
            onToggleIncludeLocation={handleToggleIncludeLocation}
            onToggleIncludeMedical={handleToggleIncludeMedical}
            onSaveCustomMessage={handleSaveCustomMessage}
            onDetectLocation={handleDetectLocation}
            onCopyMessage={handleCopyText}
            onRequestShareConfirm={(messageText) =>
              setPendingConfirm({ type: 'shareMessage', messageText })
            }
            onRequestSmsConfirm={(contact, messageText) =>
              setPendingConfirm({ type: 'smsContact', contact, messageText })
            }
          />
        )}

        {currentPage === 'setup' && (
          <SafetySetupPage
            options={options}
            profile={profile}
            contacts={contacts}
            location={location}
            sosDrafts={sosDrafts}
            onSaveProfile={handleSaveProfile}
            onNavigate={setCurrentPage}
            onDetectLocation={handleDetectLocation}
            onOpenEmergencyCard={() => setEmergencyCardOpen(true)}
            onClearSosDrafts={handleClearSosDrafts}
            onRequestResetAll={() => setPendingConfirm({ type: 'resetAll' })}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>Northbridge University · CampusSOS Student Emergency &amp; Campus Portal</p>
          <p>Options &amp; inputs persist on the backend. No automatic emergency dispatch.</p>
        </div>
      </footer>

      <EmergencyCardModal
        isOpen={emergencyCardOpen}
        profile={profile}
        contacts={contacts}
        location={location}
        helplines={options.campusHelplines}
        onClose={() => setEmergencyCardOpen(false)}
        onDownloadSuccess={() =>
          addToast('success', 'Emergency ID Card downloaded', 'Set the PNG as your lockscreen for quick access.')
        }
      />

      {modalProps && (
        <ConfirmModal
          isOpen={Boolean(pendingConfirm)}
          title={modalProps.title}
          description={modalProps.description}
          details={modalProps.details}
          confirmLabel={modalProps.confirmLabel}
          variant={modalProps.variant}
          onConfirm={handleConfirmAction}
          onCancel={() => setPendingConfirm(null)}
        />
      )}
    </div>
  );
}
