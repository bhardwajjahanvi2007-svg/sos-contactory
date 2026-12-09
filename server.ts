import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FRONTEND_OPTIONS_CATALOG } from './server/catalog.ts';
import { createDefaultBackendData, readStore, updateStore, writeStore } from './server/store.ts';
import type {
  LocationPreference,
  LocationState,
  SafeWalkState,
  SosDraftRecord,
  SosSituation,
  TrustedContact,
  UniversityInquiry,
  UniversityVisitType,
} from './src/types/sos.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_BLOOD_GROUPS = new Set(FRONTEND_OPTIONS_CATALOG.bloodGroups);
const ALLOWED_LOCATION_PREFS = new Set<LocationPreference>([
  'gps_and_landmark',
  'landmark_only',
  'manual_only',
]);
const ALLOWED_SITUATIONS = new Set<SosSituation>(['general', 'walking', 'medical', 'unsafe']);
const ALLOWED_UNIVERSITY_PROGRAMS = new Set(FRONTEND_OPTIONS_CATALOG.universityPrograms);
const ALLOWED_VISIT_TYPES = new Set<UniversityVisitType>([
  'campus_tour',
  'admissions_info',
  'safety_orientation',
]);
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateName(raw: unknown): { value?: string; error?: string } {
  if (typeof raw !== 'string') return { error: 'Name must be a string.' };
  const trimmed = raw.trim();
  if (trimmed.length < 2) return { error: 'Name must be at least 2 characters long.' };
  if (trimmed.length > 60) return { error: 'Name cannot exceed 60 characters.' };
  return { value: trimmed };
}

function validatePhone(raw: unknown): { value?: string; error?: string } {
  if (typeof raw !== 'string') return { error: 'Phone number must be a string.' };
  const trimmed = raw.trim();
  if (!trimmed) return { error: 'Please enter a phone number.' };
  if (!/^[+\d\s()-]+$/.test(trimmed)) {
    return { error: 'Use digits, spaces, +, -, or parentheses only.' };
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return { error: 'Phone number must contain between 7 and 15 digits.' };
  }
  return { value: trimmed };
}

async function createAppServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // 1. Health & Options Catalog Endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'CampusSOS Backend' });
  });

  app.get('/api/options', (_req, res) => {
    res.json({ options: FRONTEND_OPTIONS_CATALOG });
  });

  // 2. Full State Hydration (All frontend options + all saved user inputs)
  app.get('/api/state', async (_req, res) => {
    try {
      const data = await readStore();
      res.json({
        options: FRONTEND_OPTIONS_CATALOG,
        data,
      });
    } catch {
      res.status(500).json({ error: 'Unable to read saved safety data.' });
    }
  });

  // 3. Save Student Profile, Medical Card & Default Template
  app.put('/api/profile', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }

    const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
    if (displayName.length > 0 && displayName.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }
    if (displayName.length > 80) {
      res.status(400).json({ error: 'Display name cannot exceed 80 characters.' });
      return;
    }

    const campusName = typeof body.campusName === 'string' ? body.campusName.trim().slice(0, 120) : '';
    const customMessage =
      typeof body.customMessage === 'string' ? body.customMessage.trim() : '';
    if (!customMessage || customMessage.length < 5) {
      res.status(400).json({ error: 'Emergency message must be at least 5 characters.' });
      return;
    }
    if (customMessage.length > 600) {
      res.status(400).json({ error: 'Emergency message cannot exceed 600 characters.' });
      return;
    }

    const locationPreference = body.locationPreference as LocationPreference;
    if (!ALLOWED_LOCATION_PREFS.has(locationPreference)) {
      res.status(400).json({ error: 'Invalid location sharing preference.' });
      return;
    }

    const bloodGroup = typeof body.bloodGroup === 'string' ? body.bloodGroup.trim() : '';
    if (!ALLOWED_BLOOD_GROUPS.has(bloodGroup)) {
      res.status(400).json({ error: 'Invalid blood group selection.' });
      return;
    }

    const medicalNote =
      typeof body.medicalNote === 'string' ? body.medicalNote.trim().slice(0, 200) : '';

    try {
      const updated = await updateStore((current) => ({
        ...current,
        profile: {
          displayName,
          campusName,
          customMessage,
          locationPreference,
          bloodGroup,
          medicalNote,
        },
        includeLocation: locationPreference !== 'manual_only',
      }));
      res.json({ profile: updated.profile, includeLocation: updated.includeLocation });
    } catch {
      res.status(500).json({ error: 'Failed to save profile settings.' });
    }
  });

  // 4. Trusted Contacts CRUD + Priority Reordering
  app.post('/api/contacts', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid contact payload.' });
      return;
    }

    const nameRes = validateName(body.name);
    if (nameRes.error || !nameRes.value) {
      res.status(400).json({ error: nameRes.error ?? 'Invalid contact name.' });
      return;
    }

    const phoneRes = validatePhone(body.phone);
    if (phoneRes.error || !phoneRes.value) {
      res.status(400).json({ error: phoneRes.error ?? 'Invalid phone number.' });
      return;
    }

    const relation =
      typeof body.relation === 'string' && body.relation.trim()
        ? body.relation.trim().slice(0, 50)
        : 'Trusted Contact';
    const rawPriority = Number(body.priority);
    const priority = Number.isFinite(rawPriority)
      ? Math.max(1, Math.min(99, Math.round(rawPriority)))
      : 1;

    const created: TrustedContact = {
      id: `contact-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: nameRes.value,
      phone: phoneRes.value,
      relation,
      priority,
      isSample: false,
    };

    try {
      const updated = await updateStore((current) => ({
        ...current,
        contacts: [...current.contacts, created].sort((a, b) => a.priority - b.priority),
      }));
      res.status(201).json({ contact: created, contacts: updated.contacts });
    } catch {
      res.status(500).json({ error: 'Failed to save trusted contact.' });
    }
  });

  app.put('/api/contacts/reorder', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || !Array.isArray(body.orderedIds)) {
      res.status(400).json({ error: 'orderedIds array is required.' });
      return;
    }

    const orderedIds = body.orderedIds.filter(
      (id): id is string => typeof id === 'string' && SAFE_ID_REGEX.test(id)
    );

    try {
      const updated = await updateStore((current) => {
        const map = new Map(current.contacts.map((c) => [c.id, c]));
        const reordered: TrustedContact[] = [];
        for (const id of orderedIds) {
          const item = map.get(id);
          if (item) {
            reordered.push({ ...item, priority: reordered.length + 1 });
            map.delete(id);
          }
        }
        for (const remaining of map.values()) {
          reordered.push({ ...remaining, priority: reordered.length + 1 });
        }
        return {
          ...current,
          contacts: reordered,
        };
      });
      res.json({ contacts: updated.contacts });
    } catch {
      res.status(500).json({ error: 'Failed to reorder contacts.' });
    }
  });

  app.put('/api/contacts/:id', async (req, res) => {
    const { id } = req.params;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid contact identifier.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid contact payload.' });
      return;
    }

    const nameRes = validateName(body.name);
    if (nameRes.error || !nameRes.value) {
      res.status(400).json({ error: nameRes.error ?? 'Invalid contact name.' });
      return;
    }

    const phoneRes = validatePhone(body.phone);
    if (phoneRes.error || !phoneRes.value) {
      res.status(400).json({ error: phoneRes.error ?? 'Invalid phone number.' });
      return;
    }

    const relation =
      typeof body.relation === 'string' && body.relation.trim()
        ? body.relation.trim().slice(0, 50)
        : 'Trusted Contact';
    const rawPriority = Number(body.priority);
    const priority = Number.isFinite(rawPriority)
      ? Math.max(1, Math.min(99, Math.round(rawPriority)))
      : 1;

    try {
      let found = false;
      const updated = await updateStore((current) => {
        const nextContacts = current.contacts.map((c) => {
          if (c.id === id) {
            found = true;
            return {
              ...c,
              name: nameRes.value!,
              phone: phoneRes.value!,
              relation,
              priority,
              isSample: false,
            };
          }
          return c;
        });
        return {
          ...current,
          contacts: nextContacts.sort((a, b) => a.priority - b.priority),
        };
      });

      if (!found) {
        res.status(404).json({ error: 'Contact not found.' });
        return;
      }

      res.json({ contacts: updated.contacts });
    } catch {
      res.status(500).json({ error: 'Failed to update contact.' });
    }
  });

  app.delete('/api/contacts/:id', async (req, res) => {
    const { id } = req.params;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid contact identifier.' });
      return;
    }

    try {
      let removed = false;
      const updated = await updateStore((current) => {
        const filtered = current.contacts.filter((c) => {
          if (c.id === id) {
            removed = true;
            return false;
          }
          return true;
        });
        return { ...current, contacts: filtered };
      });

      if (!removed) {
        res.status(404).json({ error: 'Contact not found.' });
        return;
      }
      res.json({ contacts: updated.contacts });
    } catch {
      res.status(500).json({ error: 'Failed to delete contact.' });
    }
  });

  // 5. Save Location & Campus Landmark
  app.put('/api/location', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid location payload.' });
      return;
    }

    const landmark = typeof body.landmark === 'string' ? body.landmark.trim().slice(0, 160) : '';
    const latitude =
      typeof body.latitude === 'number' &&
      Number.isFinite(body.latitude) &&
      body.latitude >= -90 &&
      body.latitude <= 90
        ? body.latitude
        : null;
    const longitude =
      typeof body.longitude === 'number' &&
      Number.isFinite(body.longitude) &&
      body.longitude >= -180 &&
      body.longitude <= 180
        ? body.longitude
        : null;
    const accuracy =
      typeof body.accuracy === 'number' && Number.isFinite(body.accuracy) && body.accuracy >= 0
        ? body.accuracy
        : null;
    const updatedAt = typeof body.updatedAt === 'string' ? body.updatedAt.slice(0, 40) : null;
    const errorMessage =
      typeof body.errorMessage === 'string' ? body.errorMessage.slice(0, 240) : null;

    const status: LocationState['status'] =
      body.status === 'ready' && latitude !== null && longitude !== null
        ? 'ready'
        : body.status === 'error'
        ? 'error'
        : 'idle';

    try {
      const updated = await updateStore((current) => ({
        ...current,
        location: {
          status,
          latitude,
          longitude,
          accuracy,
          updatedAt,
          landmark,
          errorMessage,
        },
      }));
      res.json({ location: updated.location });
    } catch {
      res.status(500).json({ error: 'Failed to save location.' });
    }
  });

  // 6. Save Active Preferences (Situation & Include Location Toggle)
  app.put('/api/preferences', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid preferences payload.' });
      return;
    }

    try {
      const updated = await updateStore((current) => {
        const nextSituation =
          typeof body.situation === 'string' &&
          ALLOWED_SITUATIONS.has(body.situation as SosSituation)
            ? (body.situation as SosSituation)
            : current.situation;
        const nextIncludeLocation =
          typeof body.includeLocation === 'boolean'
            ? body.includeLocation
            : current.includeLocation;
        const nextIncludeMedical =
          typeof body.includeMedical === 'boolean'
            ? body.includeMedical
            : current.includeMedical;

        return {
          ...current,
          situation: nextSituation,
          includeLocation: nextIncludeLocation,
          includeMedical: nextIncludeMedical,
        };
      });
      res.json({
        situation: updated.situation,
        includeLocation: updated.includeLocation,
        includeMedical: updated.includeMedical,
      });
    } catch {
      res.status(500).json({ error: 'Failed to save preferences.' });
    }
  });

  // 7. Save Safe Walk Check-In Timer State
  app.put('/api/safewalk', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid Safe Walk payload.' });
      return;
    }

    const status: SafeWalkState['status'] =
      body.status === 'running' || body.status === 'expired' ? body.status : 'idle';
    const rawDuration = Number(body.durationMinutes);
    const durationMinutes = Number.isFinite(rawDuration)
      ? Math.max(1, Math.min(180, Math.round(rawDuration)))
      : 10;
    const destination =
      typeof body.destination === 'string' ? body.destination.trim().slice(0, 120) : '';
    const endsAt =
      status === 'running' && typeof body.endsAt === 'number' && Number.isFinite(body.endsAt)
        ? body.endsAt
        : null;

    try {
      const updated = await updateStore((current) => ({
        ...current,
        safeWalk: {
          status,
          durationMinutes,
          destination,
          endsAt,
        },
      }));
      res.json({ safeWalk: updated.safeWalk });
    } catch {
      res.status(500).json({ error: 'Failed to save Safe Walk timer.' });
    }
  });

  // 8. Save User-Confirmed SOS Draft History Entry
  app.post('/api/sos-drafts', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object' || typeof body.messageText !== 'string') {
      res.status(400).json({ error: 'messageText is required.' });
      return;
    }

    const messageText = body.messageText.trim().slice(0, 1500);
    if (!messageText) {
      res.status(400).json({ error: 'messageText cannot be empty.' });
      return;
    }

    const situation =
      typeof body.situation === 'string' && ALLOWED_SITUATIONS.has(body.situation as SosSituation)
        ? (body.situation as SosSituation)
        : 'general';
    const landmark = typeof body.landmark === 'string' ? body.landmark.trim().slice(0, 160) : '';

    const record: SosDraftRecord = {
      id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      situation,
      landmark,
      messageText,
    };

    try {
      const updated = await updateStore((current) => ({
        ...current,
        sosDrafts: [record, ...current.sosDrafts].slice(0, 15),
      }));
      res.status(201).json({ draft: record, sosDrafts: updated.sosDrafts });
    } catch {
      res.status(500).json({ error: 'Failed to record confirmed SOS draft.' });
    }
  });

  app.delete('/api/sos-drafts', async (_req, res) => {
    try {
      const updated = await updateStore((current) => ({
        ...current,
        sosDrafts: [],
      }));
      res.json({ sosDrafts: updated.sosDrafts });
    } catch {
      res.status(500).json({ error: 'Failed to clear SOS draft log.' });
    }
  });

  // 9. University Admissions & Campus Visit Inquiries
  app.post('/api/university-inquiries', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid inquiry payload.' });
      return;
    }

    const nameRes = validateName(body.fullName);
    if (nameRes.error || !nameRes.value) {
      res.status(400).json({ error: nameRes.error ?? 'Invalid full name.' });
      return;
    }

    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 120) : '';
    if (!email || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid university or personal email address.' });
      return;
    }

    let phone = '';
    if (typeof body.phone === 'string' && body.phone.trim().length > 0) {
      const phoneRes = validatePhone(body.phone);
      if (phoneRes.error || !phoneRes.value) {
        res.status(400).json({ error: phoneRes.error ?? 'Invalid phone number.' });
        return;
      }
      phone = phoneRes.value;
    }

    const program = typeof body.program === 'string' ? body.program.trim() : '';
    if (!ALLOWED_UNIVERSITY_PROGRAMS.has(program)) {
      res.status(400).json({ error: 'Please select a valid academic program.' });
      return;
    }

    const visitType = body.visitType as UniversityVisitType;
    if (!ALLOWED_VISIT_TYPES.has(visitType)) {
      res.status(400).json({ error: 'Please select a valid inquiry type.' });
      return;
    }

    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 400) : '';

    const inquiry: UniversityInquiry = {
      id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: nameRes.value,
      email,
      phone,
      program,
      visitType,
      notes,
      createdAt: new Date().toISOString(),
    };

    try {
      const updated = await updateStore((current) => ({
        ...current,
        universityInquiries: [inquiry, ...current.universityInquiries].slice(0, 20),
      }));
      res.status(201).json({ inquiry, universityInquiries: updated.universityInquiries });
    } catch {
      res.status(500).json({ error: 'Failed to save university inquiry.' });
    }
  });

  app.delete('/api/university-inquiries/:id', async (req, res) => {
    const { id } = req.params;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid inquiry identifier.' });
      return;
    }

    try {
      let removed = false;
      const updated = await updateStore((current) => {
        const filtered = current.universityInquiries.filter((item) => {
          if (item.id === id) {
            removed = true;
            return false;
          }
          return true;
        });
        return { ...current, universityInquiries: filtered };
      });
      if (!removed) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }
      res.json({ universityInquiries: updated.universityInquiries });
    } catch {
      res.status(500).json({ error: 'Failed to remove inquiry.' });
    }
  });

  // 10. Reset All Backend User Data
  app.post('/api/reset', async (_req, res) => {
    try {
      const fresh = await writeStore(createDefaultBackendData());
      res.json({ data: fresh });
    } catch {
      res.status(500).json({ error: 'Failed to reset backend data.' });
    }
  });

  // Serve Vite middlewares in dev OR built dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CampusSOS full-stack server running on http://0.0.0.0:${port}`);
  });
}

void createAppServer();
