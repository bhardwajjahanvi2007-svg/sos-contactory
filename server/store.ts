import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  BackendAppData,
  LocationState,
  SafeWalkState,
  SafetyProfile,
  SosDraftRecord,
  SosSituation,
  TrustedContact,
  UniversityInquiry,
  UniversityVisitType,
} from '../src/types/sos.ts';
import { DEFAULT_SOS_MESSAGE } from './catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.resolve(DATA_DIR, 'campussos-db.json');

const INITIAL_SAMPLE_CONTACTS: TrustedContact[] = [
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

export function createDefaultBackendData(): BackendAppData {
  const defaultProfile: SafetyProfile = {
    displayName: '',
    campusName: '',
    customMessage: DEFAULT_SOS_MESSAGE,
    locationPreference: 'gps_and_landmark',
    bloodGroup: '',
    medicalNote: '',
  };

  const defaultLocation: LocationState = {
    status: 'idle',
    latitude: null,
    longitude: null,
    accuracy: null,
    updatedAt: null,
    landmark: '',
    errorMessage: null,
  };

  const defaultSafeWalk: SafeWalkState = {
    status: 'idle',
    durationMinutes: 10,
    destination: '',
    endsAt: null,
  };

  return {
    profile: defaultProfile,
    contacts: INITIAL_SAMPLE_CONTACTS.map((c) => ({ ...c })),
    location: defaultLocation,
    safeWalk: defaultSafeWalk,
    situation: 'general',
    includeLocation: true,
    includeMedical: true,
    sosDrafts: [],
    universityInquiries: [],
    updatedAt: new Date().toISOString(),
  };
}

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function sanitizeLoadedData(raw: unknown): BackendAppData {
  const defaults = createDefaultBackendData();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  const rawProfile = (obj.profile && typeof obj.profile === 'object' ? obj.profile : {}) as Record<
    string,
    unknown
  >;
  const profile: SafetyProfile = {
    displayName: typeof rawProfile.displayName === 'string' ? rawProfile.displayName.slice(0, 80) : '',
    campusName: typeof rawProfile.campusName === 'string' ? rawProfile.campusName.slice(0, 120) : '',
    customMessage:
      typeof rawProfile.customMessage === 'string' && rawProfile.customMessage.trim().length > 0
        ? rawProfile.customMessage.slice(0, 600)
        : DEFAULT_SOS_MESSAGE,
    locationPreference:
      rawProfile.locationPreference === 'gps_and_landmark' ||
      rawProfile.locationPreference === 'landmark_only' ||
      rawProfile.locationPreference === 'manual_only'
        ? rawProfile.locationPreference
        : 'gps_and_landmark',
    bloodGroup: typeof rawProfile.bloodGroup === 'string' ? rawProfile.bloodGroup.slice(0, 8) : '',
    medicalNote:
      typeof rawProfile.medicalNote === 'string' ? rawProfile.medicalNote.slice(0, 200) : '',
  };

  const contacts: TrustedContact[] = Array.isArray(obj.contacts)
    ? obj.contacts
        .filter((c): c is TrustedContact => {
          if (!c || typeof c !== 'object') return false;
          const item = c as Record<string, unknown>;
          return (
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.phone === 'string' &&
            typeof item.priority === 'number'
          );
        })
        .map((c) => ({
          id: c.id.slice(0, 64),
          name: c.name.slice(0, 60),
          phone: c.phone.slice(0, 30),
          relation: typeof c.relation === 'string' ? c.relation.slice(0, 50) : 'Trusted Contact',
          priority: Math.max(1, Math.min(99, Math.round(c.priority))),
          isSample: Boolean(c.isSample),
        }))
        .sort((a, b) => a.priority - b.priority)
    : defaults.contacts;

  const rawLoc = (obj.location && typeof obj.location === 'object' ? obj.location : {}) as Record<
    string,
    unknown
  >;
  const location: LocationState = {
    status:
      rawLoc.status === 'idle' ||
      rawLoc.status === 'locating' ||
      rawLoc.status === 'ready' ||
      rawLoc.status === 'error'
        ? rawLoc.status === 'locating'
          ? 'idle'
          : rawLoc.status
        : 'idle',
    latitude: typeof rawLoc.latitude === 'number' && Number.isFinite(rawLoc.latitude) ? rawLoc.latitude : null,
    longitude:
      typeof rawLoc.longitude === 'number' && Number.isFinite(rawLoc.longitude) ? rawLoc.longitude : null,
    accuracy: typeof rawLoc.accuracy === 'number' && Number.isFinite(rawLoc.accuracy) ? rawLoc.accuracy : null,
    updatedAt: typeof rawLoc.updatedAt === 'string' ? rawLoc.updatedAt.slice(0, 40) : null,
    landmark: typeof rawLoc.landmark === 'string' ? rawLoc.landmark.slice(0, 160) : '',
    errorMessage: typeof rawLoc.errorMessage === 'string' ? rawLoc.errorMessage.slice(0, 240) : null,
  };

  const rawWalk = (obj.safeWalk && typeof obj.safeWalk === 'object' ? obj.safeWalk : {}) as Record<
    string,
    unknown
  >;
  let walkStatus: SafeWalkState['status'] =
    rawWalk.status === 'idle' || rawWalk.status === 'running' || rawWalk.status === 'expired'
      ? rawWalk.status
      : 'idle';
  let walkEndsAt =
    typeof rawWalk.endsAt === 'number' && Number.isFinite(rawWalk.endsAt) ? rawWalk.endsAt : null;

  if (walkStatus === 'running' && walkEndsAt !== null && walkEndsAt <= Date.now()) {
    walkStatus = 'expired';
    walkEndsAt = null;
  }

  const safeWalk: SafeWalkState = {
    status: walkStatus,
    durationMinutes:
      typeof rawWalk.durationMinutes === 'number' && Number.isFinite(rawWalk.durationMinutes)
        ? Math.max(1, Math.min(180, Math.round(rawWalk.durationMinutes)))
        : 10,
    destination: typeof rawWalk.destination === 'string' ? rawWalk.destination.slice(0, 120) : '',
    endsAt: walkEndsAt,
  };

  const situation: SosSituation =
    obj.situation === 'general' ||
    obj.situation === 'walking' ||
    obj.situation === 'medical' ||
    obj.situation === 'unsafe'
      ? obj.situation
      : 'general';

  const includeLocation =
    typeof obj.includeLocation === 'boolean' ? obj.includeLocation : profile.locationPreference !== 'manual_only';

  const includeMedical =
    typeof obj.includeMedical === 'boolean' ? obj.includeMedical : true;

  const sosDrafts: SosDraftRecord[] = Array.isArray(obj.sosDrafts)
    ? obj.sosDrafts
        .filter((d): d is SosDraftRecord => {
          if (!d || typeof d !== 'object') return false;
          const item = d as Record<string, unknown>;
          return (
            typeof item.id === 'string' &&
            typeof item.createdAt === 'string' &&
            typeof item.messageText === 'string'
          );
        })
        .slice(0, 20)
    : [];

  const universityInquiries: UniversityInquiry[] = Array.isArray(obj.universityInquiries)
    ? obj.universityInquiries
        .filter((item): item is UniversityInquiry => {
          if (!item || typeof item !== 'object') return false;
          const record = item as Record<string, unknown>;
          return (
            typeof record.id === 'string' &&
            typeof record.fullName === 'string' &&
            typeof record.email === 'string' &&
            typeof record.program === 'string' &&
            typeof record.createdAt === 'string'
          );
        })
        .map((item) => {
          const visitType: UniversityVisitType =
            item.visitType === 'campus_tour' ||
            item.visitType === 'admissions_info' ||
            item.visitType === 'safety_orientation'
              ? item.visitType
              : 'campus_tour';
          return {
            id: item.id.slice(0, 64),
            fullName: item.fullName.slice(0, 80),
            email: item.email.slice(0, 120),
            phone: typeof item.phone === 'string' ? item.phone.slice(0, 30) : '',
            program: item.program.slice(0, 120),
            visitType,
            notes: typeof item.notes === 'string' ? item.notes.slice(0, 400) : '',
            createdAt: item.createdAt.slice(0, 40),
          };
        })
        .slice(0, 20)
    : [];

  return {
    profile,
    contacts,
    location,
    safeWalk,
    situation,
    includeLocation,
    includeMedical,
    sosDrafts,
    universityInquiries,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

export async function readStore(): Promise<BackendAppData> {
  await ensureDataDir();
  try {
    const content = await fs.readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(content) as unknown;
    return sanitizeLoadedData(parsed);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      const initial = createDefaultBackendData();
      await writeStore(initial);
      return initial;
    }
    return createDefaultBackendData();
  }
}

export async function writeStore(data: BackendAppData): Promise<BackendAppData> {
  const nextData: BackendAppData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };

  const task = writeQueue.then(async () => {
    await ensureDataDir();
    const tmpPath = path.resolve(DATA_DIR, `campussos-db.${process.pid}.${Date.now()}.tmp`);
    await fs.writeFile(tmpPath, JSON.stringify(nextData, null, 2), 'utf8');
    await fs.rename(tmpPath, DB_PATH);
  });

  writeQueue = task.catch(() => {});
  await task;
  return nextData;
}

export async function updateStore(
  updater: (current: BackendAppData) => BackendAppData
): Promise<BackendAppData> {
  let result: BackendAppData | null = null;
  const task = writeQueue.then(async () => {
    const current = await readStoreWithoutLock();
    const updated = updater(current);
    updated.updatedAt = new Date().toISOString();
    await ensureDataDir();
    const tmpPath = path.resolve(DATA_DIR, `campussos-db.${process.pid}.${Date.now()}.tmp`);
    await fs.writeFile(tmpPath, JSON.stringify(updated, null, 2), 'utf8');
    await fs.rename(tmpPath, DB_PATH);
    result = updated;
  });

  writeQueue = task.catch(() => {});
  await task;
  return result ?? createDefaultBackendData();
}

async function readStoreWithoutLock(): Promise<BackendAppData> {
  await ensureDataDir();
  try {
    const content = await fs.readFile(DB_PATH, 'utf8');
    return sanitizeLoadedData(JSON.parse(content) as unknown);
  } catch {
    return createDefaultBackendData();
  }
}
