import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Microscope,
  Phone,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import {
  FrontendOptionsCatalog,
  LocationState,
  PageId,
  SafetyProfile,
  TrustedContact,
  UniversityInquiry,
  UniversityVisitType,
} from '../types/sos';
import { formatTelHref, validateContactName, validatePhoneNumber } from '../utils/sosHelpers';

interface UniversityHomePageProps {
  options: FrontendOptionsCatalog;
  profile: SafetyProfile;
  contacts: TrustedContact[];
  location: LocationState;
  inquiries: UniversityInquiry[];
  onNavigate: (page: PageId) => void;
  onOpenEmergencyCard: () => void;
  onSubmitInquiry: (input: {
    fullName: string;
    email: string;
    phone: string;
    program: string;
    visitType: UniversityVisitType;
    notes: string;
  }) => Promise<boolean>;
  onDeleteInquiry: (id: string) => Promise<void>;
}

const HERO_CAMPUS_IMAGE = '/src/assets/images/hero_university_campus_1796805695743.jpg';
const LIBRARY_IMAGE = '/src/assets/images/campus_library_hall_1796805694369.jpg';
const LAB_IMAGE = '/src/assets/images/campus_innovation_lab_1796805695019.jpg';

const VISIT_TYPE_LABELS: Record<UniversityVisitType, string> = {
  campus_tour: 'Guided Campus Visit',
  admissions_info: 'Admissions Counseling',
  safety_orientation: 'Hostel & Safety Briefing',
};

export function UniversityHomePage({
  options,
  profile,
  contacts,
  location,
  inquiries,
  onNavigate,
  onOpenEmergencyCard,
  onSubmitInquiry,
  onDeleteInquiry,
}: UniversityHomePageProps) {
  const universityTitle = profile.campusName.trim() || 'Northbridge University';

  const [schoolTrack, setSchoolTrack] = useState<'all' | 'stem' | 'humanities'>('all');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(
    options.universitySchools[0]?.id ?? 'school-engineering'
  );
  const [noticeCategory, setNoticeCategory] = useState<
    'All' | 'Admissions' | 'Academics' | 'Campus Life'
  >('All');

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [libraryImgFailed, setLibraryImgFailed] = useState(false);
  const [labImgFailed, setLabImgFailed] = useState(false);

  // Admissions / Campus Visit Inquiry Form state
  const [fullName, setFullName] = useState(profile.displayName || '');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [program, setProgram] = useState(
    options.universityPrograms[0] ?? 'B.Tech Computer Science & Engineering'
  );
  const [visitType, setVisitType] = useState<UniversityVisitType>('campus_tour');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filteredSchools = useMemo(() => {
    if (schoolTrack === 'all') return options.universitySchools;
    return options.universitySchools.filter((s) => s.track === schoolTrack);
  }, [options.universitySchools, schoolTrack]);

  const filteredNotices = useMemo(() => {
    if (noticeCategory === 'All') return options.universityNotices;
    return options.universityNotices.filter((n) => n.category === noticeCategory);
  }, [options.universityNotices, noticeCategory]);

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectProgramAndScroll = (schoolName: string) => {
    const lower = schoolName.toLowerCase();
    const matched = options.universityPrograms.find((p) => {
      if (lower.includes('engineering')) return p.includes('B.Tech');
      if (lower.includes('science')) return p.includes('B.Sc.');
      if (lower.includes('design')) return p.includes('B.Arch') || p.includes('B.Des');
      if (lower.includes('humanities')) return p.includes('B.A.');
      return false;
    });
    if (matched) setProgram(matched);
    scrollToSection('university-inquiry-section');
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameErr = validateContactName(fullName);
    if (nameErr) {
      setFormError(nameErr);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (phone.trim()) {
      const phoneErr = validatePhoneNumber(phone);
      if (phoneErr) {
        setFormError(phoneErr);
        return;
      }
    }

    setSubmitting(true);
    const ok = await onSubmitInquiry({
      fullName: fullName.trim(),
      email: trimmedEmail,
      phone: phone.trim(),
      program,
      visitType,
      notes: notes.trim(),
    });
    setSubmitting(false);

    if (ok) {
      setEmail('');
      setPhone('');
      setNotes('');
    }
  };

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* 1. Institutional Hero Split */}
      <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-gray-500">
                {universityTitle}
                <span aria-hidden="true" className="mx-2 text-gray-300">
                  ·
                </span>
                Central Residential Campus
                <span aria-hidden="true" className="mx-2 text-gray-300">
                  ·
                </span>
                Est. 1968
              </p>

              <h1
                className="font-display font-bold tracking-tight text-gray-900 leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Scholarship, Craft, and Everyday Campus Care
              </h1>

              <p className="text-base text-gray-600 leading-relaxed max-w-[65ch]">
                An interdisciplinary residential university uniting engineering studios, pure
                sciences, architecture workshops, and policy research—supported around the clock by
                student-first campus safety infrastructure.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Open Student SOS Portal</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('university-inquiry-section')}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                >
                  <span>Request Campus Visit</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Operational Utility Strip */}
            <div className="pt-5 border-t border-gray-200 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-600">
              <span>
                <strong className="font-semibold text-gray-900">Central Library:</strong>{' '}
                <span className="font-mono tabular-nums">07:30–23:00</span>
              </span>
              <span aria-hidden="true" className="text-gray-300">
                ·
              </span>
              <span>
                <strong className="font-semibold text-gray-900">Campus Gate Security:</strong>{' '}
                <span className="font-mono tabular-nums">24/7</span>
              </span>
              <span aria-hidden="true" className="text-gray-300">
                ·
              </span>
              <span>
                <strong className="font-semibold text-gray-900">Autumn Term 2026:</strong>{' '}
                Applications Open
              </span>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[440px] bg-gray-100">
            {!heroImgFailed ? (
              <img
                src={HERO_CAMPUS_IMAGE}
                alt="Northbridge University main quadrangle and glass-enclosed academic atrium at golden hour"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full lg:h-full object-cover block"
              />
            ) : (
              <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-gray-900 via-gray-800 to-red-950 flex flex-col items-center justify-center p-8 text-center text-white">
                <Building2 className="w-10 h-10 text-red-400 mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold">{universityTitle}</p>
                <p className="text-xs text-gray-300 mt-1">Central Quadrangle &amp; Atrium</p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
            />
            <p className="absolute bottom-4 left-5 right-5 text-xs font-medium text-white/95 tracking-wide">
              Main Quadrangle &amp; Glass Atrium · Northbridge Central Campus
            </p>
          </div>
        </div>

        {/* 2. Full-Width 4-Column Institutional Key Numbers Strip */}
        <div className="border-t border-gray-200 bg-[#F8F9FA] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
          <div className="px-6 py-5">
            <p className="font-mono text-2xl font-semibold text-gray-900 tabular-nums">14,200</p>
            <p className="text-xs text-gray-600 mt-1">
              Enrolled Students · Undergraduate &amp; Doctoral
            </p>
          </div>
          <div className="px-6 py-5">
            <p className="font-mono text-2xl font-semibold text-gray-900 tabular-nums">4</p>
            <p className="text-xs text-gray-600 mt-1">
              Academic Schools · 7 Core Degree Tracks
            </p>
          </div>
          <div className="px-6 py-5">
            <p className="font-mono text-2xl font-semibold text-gray-900 tabular-nums">18:1</p>
            <p className="text-xs text-gray-600 mt-1">
              Faculty-to-Student Ratio · Studio &amp; Lab
            </p>
          </div>
          <div className="px-6 py-5">
            <p className="font-mono text-2xl font-semibold text-red-600 tabular-nums">24/7</p>
            <p className="text-xs text-gray-600 mt-1">
              Campus Safety Desk · Integrated SOS Tools
            </p>
          </div>
        </div>
      </section>

      {/* 3. Academic Schools & Campus Facilities (Asymmetric Split) */}
      <section id="academic-schools" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Editorial Numbered Schools List */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-gray-200">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900">
                Academic Schools &amp; Faculties
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Select a school to inspect degree tracks, annual intake, and faculty leadership.
              </p>
            </div>

            {/* Functional Interactive Filter Tabs */}
            <div
              role="group"
              aria-label="Filter academic schools"
              className="inline-flex items-center gap-1 p-1 bg-gray-100 rounded-lg self-start sm:self-auto"
            >
              {(
                [
                  { id: 'all', label: 'All Schools' },
                  { id: 'stem', label: 'STEM & Labs' },
                  { id: 'humanities', label: 'Design & Policy' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSchoolTrack(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                    schoolTrack === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredSchools.map((school) => {
              const isSelected = selectedSchoolId === school.id;
              return (
                <article key={school.id} className="py-5 first:pt-5 last:pb-1">
                  <div className="flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setSelectedSchoolId(school.id)}
                      className="text-left group flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-md"
                    >
                      <h3 className="font-display text-lg font-semibold text-gray-900 group-hover:text-red-600 transition-colors">
                        <span className="font-mono text-sm text-gray-400 mr-2 tabular-nums">
                          {school.number}.
                        </span>
                        {school.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 tabular-nums">
                        {school.degrees}
                        <span aria-hidden="true" className="mx-2 text-gray-300">
                          ·
                        </span>
                        {school.intakeCount}
                        <span aria-hidden="true" className="mx-2 text-gray-300">
                          ·
                        </span>
                        Dean: {school.dean}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectProgramAndScroll(school.name)}
                      className="text-xs font-semibold text-red-600 hover:text-red-700 py-1.5 px-2.5 rounded-md hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      Inquire
                    </button>
                  </div>

                  <p
                    className={`text-sm text-gray-600 leading-relaxed mt-2.5 ${
                      isSelected ? 'text-gray-800' : ''
                    }`}
                  >
                    {school.summary}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right: Architectural Facilities Media Column */}
        <div className="lg:col-span-5 space-y-6">
          <figure className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
              {!libraryImgFailed ? (
                <img
                  src={LIBRARY_IMAGE}
                  alt="Central Timber Reading Hall with floor-to-ceiling study desks and daylight windows"
                  referrerPolicy="no-referrer"
                  onError={() => setLibraryImgFailed(true)}
                  className="w-full h-full object-cover block"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center p-6 text-center text-gray-600">
                  <BookOpen className="w-8 h-8 text-gray-400 mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-800">Central Timber Reading Hall</p>
                </div>
              )}
            </div>
            <figcaption className="px-5 py-4 border-t border-gray-200">
              <p className="text-sm font-semibold text-gray-900">
                Central Timber Reading Hall
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Fig. 01 · 340,000 Print &amp; Digital Volumes · Open until 23:00 daily
              </p>
            </figcaption>
          </figure>

          <figure className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
              {!labImgFailed ? (
                <img
                  src={LAB_IMAGE}
                  alt="Applied Robotics and Electronics Research Laboratory with precision instruments"
                  referrerPolicy="no-referrer"
                  onError={() => setLabImgFailed(true)}
                  className="w-full h-full object-cover block"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center p-6 text-center text-gray-600">
                  <Microscope className="w-8 h-8 text-gray-400 mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-gray-800">
                    Applied Robotics &amp; Optics Lab
                  </p>
                </div>
              )}
            </div>
            <figcaption className="px-5 py-4 border-t border-gray-200">
              <p className="text-sm font-semibold text-gray-900">
                Applied Robotics &amp; Optics Laboratory
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Fig. 02 · Engineering Block B · Undergraduate Fabrication &amp; Testing
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 4. Campus Notices Bulletin + Integrated Student Safety Portal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Notices Board */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-gray-200">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900">
                University Notices &amp; Bulletin
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Official announcements from Admissions, Registrar, and Hostel Administration.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter campus notices"
              className="inline-flex items-center gap-1 p-1 bg-gray-100 rounded-lg self-start sm:self-auto"
            >
              {(['All', 'Admissions', 'Academics', 'Campus Life'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNoticeCategory(cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                    noticeCategory === cat
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredNotices.map((notice) => (
              <article key={notice.id} className="py-5 first:pt-5 last:pb-1">
                <p className="text-xs text-gray-500 tabular-nums">
                  {notice.date}
                  <span aria-hidden="true" className="mx-2 text-gray-300">
                    ·
                  </span>
                  {notice.category}
                  <span aria-hidden="true" className="mx-2 text-gray-300">
                    ·
                  </span>
                  <span className="font-medium text-gray-700">{notice.deadline}</span>
                </p>
                <h3 className="font-display text-base font-semibold text-gray-900 mt-1.5">
                  {notice.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mt-1.5">{notice.summary}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Integrated CampusSOS Student Safety Card */}
        <aside className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-red-600">
              Student Welfare · Built-In Safety Portal
            </p>
            <h2 className="font-display text-xl font-bold tracking-tight text-gray-900 mt-1">
              CampusSOS Preparedness
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mt-2">
              Every resident and day scholar has direct access to user-confirmed emergency message
              drafts, trusted contact dialing, and campus Safe Walk timers.
            </p>
          </div>

          <dl className="divide-y divide-gray-200 border-y border-gray-200 text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-gray-600">Trusted Contacts</dt>
              <dd className="font-mono font-semibold text-gray-900 tabular-nums">
                {contacts.length} Saved
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-gray-600">Campus Landmark</dt>
              <dd className="font-medium text-gray-900 truncate max-w-[180px]">
                {location.landmark.trim() || 'Not set yet'}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-gray-600">Emergency ID Card</dt>
              <dd className="font-medium text-gray-900">
                {profile.displayName.trim() ? profile.displayName : 'Setup Recommended'}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>SOS Home</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Trusted Contacts</span>
            </button>
            <button
              type="button"
              onClick={onOpenEmergencyCard}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors whitespace-nowrap sm:col-span-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>View &amp; Export Lockscreen ID Card</span>
            </button>
          </div>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-gray-700">Direct Emergency Helplines</p>
            <div className="divide-y divide-gray-200 border-t border-gray-200">
              {options.campusHelplines.map((line) => (
                <a
                  key={line.number}
                  href={formatTelHref(line.number)}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm hover:text-red-600 transition-colors focus:outline-none focus-visible:text-red-600"
                >
                  <div>
                    <p className="font-medium text-gray-900">{line.label}</p>
                    <p className="text-xs text-gray-500">{line.note}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-red-600 tabular-nums shrink-0">
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    {line.number}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* 5. Admissions & Campus Visit Inquiry Form (Backend-Persisted) */}
      <section
        id="university-inquiry-section"
        className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900">
              Admissions &amp; Campus Visit Inquiry
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Schedule a guided campus walkthrough, request curriculum details from an academic
              school, or book a student safety &amp; hostel orientation session. Submitted inquiries
              are saved directly on the server.
            </p>

            {inquiries.length > 0 && (
              <div className="pt-4 border-t border-gray-200 space-y-3">
                <p className="text-xs font-semibold text-gray-700">
                  Saved Inquiries ({inquiries.length})
                </p>
                <div className="divide-y divide-gray-200 border-t border-gray-200">
                  {inquiries.map((item) => (
                    <div key={item.id} className="py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {item.fullName}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5 truncate">{item.program}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {VISIT_TYPE_LABELS[item.visitType]}
                          <span aria-hidden="true" className="mx-1.5 text-gray-300">
                            ·
                          </span>
                          <span className="font-mono tabular-nums">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteInquiry(item.id)}
                        aria-label={`Remove inquiry for ${item.fullName}`}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleInquirySubmit} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-name" className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>

              <div>
                <label htmlFor="inq-email" className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav.mehta@example.edu"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-phone" className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98100 12345"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>

              <div>
                <label htmlFor="inq-visit" className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Inquiry Purpose
                </label>
                <select
                  id="inq-visit"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value as UniversityVisitType)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                >
                  <option value="campus_tour">Guided Campus Visit</option>
                  <option value="admissions_info">Admissions Counseling</option>
                  <option value="safety_orientation">Hostel &amp; Safety Briefing</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inq-program" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Academic Program of Interest
              </label>
              <select
                id="inq-program"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
              >
                {options.universityPrograms.map((prog) => (
                  <option key={prog} value={prog}>
                    {prog}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inq-notes" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Questions or Preferred Visit Date (Optional)
              </label>
              <textarea
                id="inq-notes"
                rows={3}
                maxLength={400}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share questions about hostel facilities, scholarships, or laboratory tours..."
                className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600 resize-y"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                <span>Saved immediately to campus records</span>
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{submitting ? 'Saving Inquiry...' : 'Submit Campus Inquiry'}</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
