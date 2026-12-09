import type { FrontendOptionsCatalog } from '../src/types/sos.ts';

export const DEFAULT_SOS_MESSAGE =
  'EMERGENCY SOS: I am on campus and need immediate help. Please call or reach out to me as soon as possible.';

export const FRONTEND_OPTIONS_CATALOG: FrontendOptionsCatalog = {
  defaultSosMessage: DEFAULT_SOS_MESSAGE,
  situationPresets: [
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
  ],
  campusQuickZones: [
    'Main Gate',
    'Central Library',
    'Hostel Block',
    'Academic Block',
    'Cafeteria',
    'Sports Complex',
  ],
  campusHelplines: [
    { label: 'National Emergency', number: '112', note: 'Police, Fire & Ambulance' },
    { label: 'Women Helpline', number: '1091', note: '24/7 Support Line' },
    { label: 'Ambulance Service', number: '108', note: 'Medical Emergency' },
  ],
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
    'EMERGENCY SOS: I am on campus and need immediate help. Please call or reach out to me as soon as possible.',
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
