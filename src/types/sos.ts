export type PageId = 'university' | 'home' | 'contacts' | 'preview' | 'setup';

export type LocationPreference = 'gps_and_landmark' | 'landmark_only' | 'manual_only';

export type SosSituation = 'general' | 'walking' | 'medical' | 'unsafe';

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
  priority: number;
  isSample?: boolean;
}

export interface LocationState {
  status: 'idle' | 'locating' | 'ready' | 'error';
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  updatedAt: string | null;
  landmark: string;
  errorMessage: string | null;
}

export interface SafetyProfile {
  displayName: string;
  campusName: string;
  customMessage: string;
  locationPreference: LocationPreference;
  bloodGroup?: string;
  medicalNote?: string;
}

export interface SafeWalkState {
  status: 'idle' | 'running' | 'expired';
  durationMinutes: number;
  destination: string;
  endsAt: number | null;
}

export interface SosDraftRecord {
  id: string;
  createdAt: string;
  situation: SosSituation;
  landmark: string;
  messageText: string;
}

export interface SituationPresetOption {
  id: SosSituation;
  label: string;
  shortHint: string;
  messageLine: string;
}

export interface HelplineOption {
  label: string;
  number: string;
  note: string;
}

export interface LocationPreferenceOption {
  value: LocationPreference;
  title: string;
  desc: string;
}

export interface SafetyGuidelineOption {
  number: string;
  title: string;
  body: string;
}

export interface QuickMessageSnippetOption {
  label: string;
  text: string;
}

export interface UniversitySchoolOption {
  id: string;
  number: string;
  name: string;
  track: 'stem' | 'humanities';
  dean: string;
  degrees: string;
  intakeCount: string;
  summary: string;
}

export interface UniversityNoticeOption {
  id: string;
  date: string;
  category: 'Admissions' | 'Academics' | 'Campus Life';
  title: string;
  summary: string;
  deadline: string;
}

export type UniversityVisitType = 'campus_tour' | 'admissions_info' | 'safety_orientation';

export interface UniversityInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  program: string;
  visitType: UniversityVisitType;
  notes: string;
  createdAt: string;
}

export interface FrontendOptionsCatalog {
  defaultSosMessage: string;
  situationPresets: SituationPresetOption[];
  campusQuickZones: string[];
  campusHelplines: HelplineOption[];
  bloodGroups: string[];
  relationSuggestions: string[];
  quickMessagePresets: string[];
  quickMessageSnippets: QuickMessageSnippetOption[];
  locationPreferences: LocationPreferenceOption[];
  safeWalkDurations: number[];
  safetyGuidelines: SafetyGuidelineOption[];
  universitySchools: UniversitySchoolOption[];
  universityNotices: UniversityNoticeOption[];
  universityPrograms: string[];
}

export interface BackendAppData {
  profile: SafetyProfile;
  contacts: TrustedContact[];
  location: LocationState;
  safeWalk: SafeWalkState;
  situation: SosSituation;
  includeLocation: boolean;
  includeMedical: boolean;
  sosDrafts: SosDraftRecord[];
  universityInquiries: UniversityInquiry[];
  updatedAt: string;
}

export interface BackendStateResponse {
  options: FrontendOptionsCatalog;
  data: BackendAppData;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
