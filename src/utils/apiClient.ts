import type {
  BackendAppData,
  BackendStateResponse,
  LocationState,
  SafeWalkState,
  SafetyProfile,
  SosDraftRecord,
  SosSituation,
  TrustedContact,
  UniversityInquiry,
  UniversityVisitType,
} from '../types/sos';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return payload;
}

export const apiClient = {
  getState(): Promise<BackendStateResponse> {
    return requestJson<BackendStateResponse>('/api/state');
  },

  saveProfile(profile: SafetyProfile): Promise<{ profile: SafetyProfile; includeLocation: boolean }> {
    return requestJson('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },

  addContact(
    contact: Omit<TrustedContact, 'id'>
  ): Promise<{ contact: TrustedContact; contacts: TrustedContact[] }> {
    return requestJson('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(contact),
    });
  },

  updateContact(contact: TrustedContact): Promise<{ contacts: TrustedContact[] }> {
    return requestJson(`/api/contacts/${encodeURIComponent(contact.id)}`, {
      method: 'PUT',
      body: JSON.stringify(contact),
    });
  },

  deleteContact(id: string): Promise<{ contacts: TrustedContact[] }> {
    return requestJson(`/api/contacts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  reorderContacts(orderedIds: string[]): Promise<{ contacts: TrustedContact[] }> {
    return requestJson('/api/contacts/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    });
  },

  saveLocation(location: LocationState): Promise<{ location: LocationState }> {
    return requestJson('/api/location', {
      method: 'PUT',
      body: JSON.stringify(location),
    });
  },

  savePreferences(prefs: {
    situation?: SosSituation;
    includeLocation?: boolean;
    includeMedical?: boolean;
  }): Promise<{ situation: SosSituation; includeLocation: boolean; includeMedical: boolean }> {
    return requestJson('/api/preferences', {
      method: 'PUT',
      body: JSON.stringify(prefs),
    });
  },

  saveSafeWalk(safeWalk: SafeWalkState): Promise<{ safeWalk: SafeWalkState }> {
    return requestJson('/api/safewalk', {
      method: 'PUT',
      body: JSON.stringify(safeWalk),
    });
  },

  recordSosDraft(input: {
    situation: SosSituation;
    landmark: string;
    messageText: string;
  }): Promise<{ draft: SosDraftRecord; sosDrafts: SosDraftRecord[] }> {
    return requestJson('/api/sos-drafts', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  clearSosDrafts(): Promise<{ sosDrafts: SosDraftRecord[] }> {
    return requestJson('/api/sos-drafts', {
      method: 'DELETE',
    });
  },

  submitUniversityInquiry(input: {
    fullName: string;
    email: string;
    phone: string;
    program: string;
    visitType: UniversityVisitType;
    notes: string;
  }): Promise<{ inquiry: UniversityInquiry; universityInquiries: UniversityInquiry[] }> {
    return requestJson('/api/university-inquiries', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  deleteUniversityInquiry(id: string): Promise<{ universityInquiries: UniversityInquiry[] }> {
    return requestJson(`/api/university-inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  resetAll(): Promise<{ data: BackendAppData }> {
    return requestJson('/api/reset', {
      method: 'POST',
    });
  },
};
