import {
  FrontendOptionsCatalog,
  LocationState,
  SafetyProfile,
  SituationPresetOption,
  SosSituation,
  TrustedContact,
} from '../types/sos';

export const DEFAULT_SOS_MESSAGE =
  'EMERGENCY SOS: I am on campus and need immediate help. Please call or reach out to me as soon as possible.';

export const SITUATION_PRESETS: SituationPresetOption[] = [
  {
    id: 'general',
    label: 'Urgent SOS',
    shortHint: 'Immediate campus help',
    messageLine: '',
  },
  {
    id: 'walking',
    label: 'Walking Alone',
    shortHint: 'Check-in while moving',
    messageLine:
      'Situation: I am walking across campus alone right now and need someone on call with me.',
  },
  {
    id: 'medical',
    label: 'Medical Aid',
    shortHint: 'Health or injury help',
    messageLine: 'Situation: I need urgent medical assistance on campus.',
  },
  {
    id: 'unsafe',
    label: 'Unsafe Spot',
    shortHint: 'Feeling threatened',
    messageLine:
      'Situation: I feel unsafe in my current area and need immediate support or escort.',
  },
];

export const CAMPUS_QUICK_ZONES = [
  'Main Gate',
  'Central Library',
  'Hostel Block',
  'Academic Block',
  'Cafeteria',
  'Sports Complex',
];

export const CAMPUS_HELPLINES = [
  { label: 'National Emergency', number: '112', note: 'Police, Fire & Ambulance' },
  { label: 'Women Helpline', number: '1091', note: '24/7 Support Line' },
  { label: 'Ambulance Service', number: '108', note: 'Medical Emergency' },
];

export const FALLBACK_OPTIONS_CATALOG: FrontendOptionsCatalog = {
  defaultSosMessage: DEFAULT_SOS_MESSAGE,
  situationPresets: SITUATION_PRESETS,
  campusQuickZones: CAMPUS_QUICK_ZONES,
  campusHelplines: CAMPUS_HELPLINES,
  bloodGroups: ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  relationSuggestions: [
    'Mother',
    'Father',
    'Sister / Brother',
    'Roommate',
    'Campus Friend',
    'Hostel Warden',
  ],
  quickMessagePresets: [
    DEFAULT_SOS_MESSAGE,
    'URGENT: I feel unsafe on campus right now. Please call me immediately and stay on the line.',
    'SOS ALERT: I need urgent assistance at my current campus location. Please contact me or campus security.',
  ],
  quickMessageSnippets: [
    { label: '+ Hinglish Urgency', text: 'Kripya turant call karein.' },
    { label: '+ Stay on Call', text: 'Please stay on call until I am safe.' },
  ],
  locationPreferences: [
    {
      value: 'gps_and_landmark',
      title: 'GPS coordinates & campus landmark',
      desc: 'Recommended: includes both GPS map link and your typed campus spot in SOS drafts.',
    },
    {
      value: 'landmark_only',
      title: 'Campus landmark text only',
      desc: 'Includes only the campus building or hostel name you type, without GPS coordinates.',
    },
    {
      value: 'manual_only',
      title: 'Off by default (manual opt-in)',
      desc: 'Location is excluded from SOS drafts unless you turn it on in Message Preview.',
    },
  ],
  safeWalkDurations: [5, 10, 15, 30],
  safetyGuidelines: [
    {
      number: '01',
      title: 'Move to a well-lit, populated campus area',
      body: 'If you feel unsafe, head toward a main campus gate, library desk, security booth, or hostel reception where people are present.',
    },
    {
      number: '02',
      title: 'Dial campus security or 112 directly',
      body: 'CampusSOS prepares drafts for your trusted contacts—it never calls police automatically. Always place an emergency call directly when in immediate danger.',
    },
    {
      number: '03',
      title: 'Share your exact building or floor landmark',
      body: 'GPS coordinates help outdoors, while typing your hostel block, floor, or classroom name helps friends find you faster indoors.',
    },
    {
      number: '04',
      title: 'Keep Priority 1 & 2 contacts up to date',
      body: 'Verify phone numbers of at least one parent/guardian and one nearby campus roommate or friend so help is reachable both locally and at home.',
    },
  ],
  universitySchools: [
    {
      id: 'school-engineering',
      number: '01',
      name: 'School of Engineering & Robotics',
      track: 'stem',
      dean: 'Prof. Arvind Kulkarni',
      degrees: 'B.Tech · M.Tech · Ph.D.',
      intakeCount: '480 Seats / Year',
      summary:
        'Applied computing, embedded hardware, autonomous systems, and sustainable civil infrastructure anchored by 18 research laboratories.',
    },
    {
      id: 'school-sciences',
      number: '02',
      name: 'School of Natural & Data Sciences',
      track: 'stem',
      dean: 'Dr. Meera Subramanian',
      degrees: 'B.Sc. (Hons) · M.Sc. · Ph.D.',
      intakeCount: '320 Seats / Year',
      summary:
        'Pure mathematics, statistical modeling, molecular biology, and environmental instrumentation with undergraduate lab fellowships.',
    },
    {
      id: 'school-design',
      number: '03',
      name: 'School of Architecture & Design',
      track: 'humanities',
      dean: 'Prof. Kabir Malhotra',
      degrees: 'B.Arch · B.Des · M.Des',
      intakeCount: '180 Seats / Year',
      summary:
        'Urban studio practice, human-centered product systems, timber fabrication workshops, and resilient campus planning.',
    },
    {
      id: 'school-humanities',
      number: '04',
      name: 'School of Humanities, Law & Policy',
      track: 'humanities',
      dean: 'Dr. Nandini Chatterjee',
      degrees: 'B.A. (Hons) · LL.B. · M.P.P.',
      intakeCount: '260 Seats / Year',
      summary:
        'Constitutional studies, public economics, digital governance, and archival research centered in the East Quadrangle.',
    },
  ],
  universityNotices: [
    {
      id: 'notice-admissions',
      date: 'May 18, 2026',
      category: 'Admissions',
      title: 'Autumn 2026 Undergraduate & Postgraduate Applications Open',
      summary:
        'Submit program preferences and request a guided residential campus walkthrough with faculty advisors before the priority review window closes.',
      deadline: 'Priority Deadline: June 30, 2026',
    },
    {
      id: 'notice-orientation',
      date: 'May 12, 2026',
      category: 'Campus Life',
      title: 'Mandatory Student Safety Orientation & CampusSOS Onboarding',
      summary:
        'All incoming hostel residents are encouraged to register two trusted emergency contacts and test Safe Walk check-ins during orientation week.',
      deadline: 'Hostel Check-In: August 04, 2026',
    },
    {
      id: 'notice-library',
      date: 'May 06, 2026',
      category: 'Academics',
      title: 'Central Timber Reading Hall Extended Examination Hours',
      summary:
        'Main reading hall and quiet study bays remain open daily from 07:30 to 23:00 with 24/7 campus shuttle and security escort support at the North Gate.',
      deadline: 'Effective: Spring Finals Session',
    },
  ],
  universityPrograms: [
    'B.Tech Computer Science & Engineering',
    'B.Tech Robotics & Autonomous Systems',
    'B.Sc. (Hons) Data Science & Mathematics',
    'B.Arch Sustainable Architecture',
    'B.Des Human-Centered Product Design',
    'B.A. (Hons) Public Policy & Economics',
    'M.Tech Applied Artificial Intelligence',
  ],
};

export const DEFAULT_PROFILE: SafetyProfile = {
  displayName: '',
  campusName: '',
  customMessage: DEFAULT_SOS_MESSAGE,
  locationPreference: 'gps_and_landmark',
  bloodGroup: '',
  medicalNote: '',
};

export const INITIAL_SAMPLE_CONTACTS: TrustedContact[] = [
  {
    id: 'sample-1',
    name: 'Priya Sharma',
    phone: '+91 98100 00001',
    relation: 'Mother',
    priority: 1,
    isSample: true,
  },
  {
    id: 'sample-2',
    name: 'Rohan Verma',
    phone: '+91 98100 00002',
    relation: 'Hostel Roommate',
    priority: 2,
    isSample: true,
  },
];

const STORAGE_KEYS = {
  PROFILE: 'campussos_profile_v1',
  CONTACTS: 'campussos_contacts_v1',
  LANDMARK: 'campussos_landmark_v1',
};

export function loadStoredProfile(): SafetyProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<SafetyProfile>;
    return {
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
      campusName: typeof parsed.campusName === 'string' ? parsed.campusName : '',
      customMessage:
        typeof parsed.customMessage === 'string' && parsed.customMessage.trim().length > 0
          ? parsed.customMessage
          : DEFAULT_SOS_MESSAGE,
      locationPreference:
        parsed.locationPreference === 'gps_and_landmark' ||
        parsed.locationPreference === 'landmark_only' ||
        parsed.locationPreference === 'manual_only'
          ? parsed.locationPreference
          : 'gps_and_landmark',
      bloodGroup: typeof parsed.bloodGroup === 'string' ? parsed.bloodGroup : '',
      medicalNote: typeof parsed.medicalNote === 'string' ? parsed.medicalNote : '',
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveStoredProfile(profile: SafetyProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStoredContacts(): TrustedContact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONTACTS);
    if (!raw) return INITIAL_SAMPLE_CONTACTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_SAMPLE_CONTACTS;
    return parsed
      .filter(
        (c): c is TrustedContact =>
          c &&
          typeof c.id === 'string' &&
          typeof c.name === 'string' &&
          typeof c.phone === 'string' &&
          typeof c.priority === 'number'
      )
      .sort((a, b) => a.priority - b.priority);
  } catch {
    return INITIAL_SAMPLE_CONTACTS;
  }
}

export function saveStoredContacts(contacts: TrustedContact[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStoredLandmark(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.LANDMARK) ?? '';
  } catch {
    return '';
  }
}

export function saveStoredLandmark(landmark: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LANDMARK, landmark);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearAllStoredData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.CONTACTS);
    localStorage.removeItem(STORAGE_KEYS.LANDMARK);
  } catch {
    // Ignore storage errors
  }
}

export function validateContactName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter a contact name.';
  if (trimmed.length < 2) return 'Name must be at least 2 characters long.';
  if (trimmed.length > 60) return 'Name cannot exceed 60 characters.';
  return null;
}

export function validatePhoneNumber(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return 'Please enter a phone number.';
  if (!/^[+\d\s()-]+$/.test(trimmed)) {
    return 'Use digits, spaces, +, -, or parentheses only.';
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return 'Phone number must contain between 7 and 15 digits.';
  }
  return null;
}

export function formatTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function formatSmsHref(phone: string, body: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `sms:${cleaned}?body=${encodeURIComponent(body)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function buildEmergencyMessage(params: {
  profile: SafetyProfile;
  location: LocationState;
  includeLocation: boolean;
  situation?: SosSituation;
  situationPresets?: SituationPresetOption[];
  includeMedical?: boolean;
  messageOverride?: string;
}): string {
  const {
    profile,
    location,
    includeLocation,
    situation = 'general',
    situationPresets = SITUATION_PRESETS,
    includeMedical = false,
    messageOverride,
  } = params;
  const lines: string[] = [];

  const senderName = profile.displayName.trim();
  const campus = profile.campusName.trim();
  const headerLine = senderName
    ? `SOS ALERT from ${senderName}${campus ? ` (${campus})` : ''}`
    : `SOS ALERT${campus ? ` (${campus})` : ''}`;

  lines.push(headerLine);
  lines.push('');

  const bodyText = (messageOverride !== undefined ? messageOverride : profile.customMessage).trim();
  lines.push(bodyText || DEFAULT_SOS_MESSAGE);

  const preset = situationPresets.find((s) => s.id === situation);
  if (preset && preset.messageLine) {
    lines.push(preset.messageLine);
  }

  if (includeMedical && (profile.bloodGroup?.trim() || profile.medicalNote?.trim())) {
    const medParts: string[] = [];
    if (profile.bloodGroup?.trim()) medParts.push(`Blood Group: ${profile.bloodGroup.trim()}`);
    if (profile.medicalNote?.trim()) medParts.push(`Note: ${profile.medicalNote.trim()}`);
    lines.push('');
    lines.push(`Medical Info: ${medParts.join(' | ')}`);
  }

  if (includeLocation) {
    const locationLines: string[] = [];
    const landmarkText = location.landmark.trim();

    if (landmarkText) {
      locationLines.push(`Campus Landmark: ${landmarkText}`);
    }

    if (
      profile.locationPreference !== 'landmark_only' &&
      location.latitude !== null &&
      location.longitude !== null
    ) {
      const lat = location.latitude.toFixed(6);
      const lng = location.longitude.toFixed(6);
      locationLines.push(`GPS Coordinates: ${lat}, ${lng}`);
      locationLines.push(`Map Link: https://maps.google.com/?q=${lat},${lng}`);
    }

    if (locationLines.length > 0) {
      lines.push('');
      lines.push('Location Details:');
      lines.push(...locationLines);
    } else {
      lines.push('');
      lines.push('Location Details: Not currently available on device.');
    }
  }

  lines.push('');
  lines.push(`Drafted at: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  } catch {
    return false;
  }
}
