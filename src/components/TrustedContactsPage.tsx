import React, { useState } from 'react';
import {
  UserPlus,
  Pencil,
  Trash2,
  Phone,
  ArrowUp,
  ArrowDown,
  Users,
  X,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { TrustedContact } from '../types/sos';
import {
  formatTelHref,
  getInitials,
  validateContactName,
  validatePhoneNumber,
} from '../utils/sosHelpers';

interface TrustedContactsPageProps {
  contacts: TrustedContact[];
  relationSuggestions: string[];
  onAddContact: (contact: Omit<TrustedContact, 'id'>) => void;
  onUpdateContact: (contact: TrustedContact) => void;
  onRequestDeleteContact: (contact: TrustedContact) => void;
  onMovePriority: (id: string, direction: 'up' | 'down') => void;
}

const FAMILY_KEYWORDS = ['mother', 'mom', 'father', 'dad', 'parent', 'sister', 'brother', 'guardian', 'family'];
const CAMPUS_KEYWORDS = ['roommate', 'friend', 'campus', 'warden', 'hostel', 'classmate', 'senior'];

export function TrustedContactsPage({
  contacts,
  relationSuggestions,
  onAddContact,
  onUpdateContact,
  onRequestDeleteContact,
  onMovePriority,
}: TrustedContactsPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState(relationSuggestions[0] || 'Mother');
  const [priority, setPriority] = useState<number>(contacts.length + 1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const hasFamilyCoverage = contacts.some((c) =>
    FAMILY_KEYWORDS.some((kw) => c.relation.toLowerCase().includes(kw))
  );
  const hasCampusCoverage = contacts.some((c) =>
    CAMPUS_KEYWORDS.some((kw) => c.relation.toLowerCase().includes(kw))
  );

  const resetForm = (nextPriority?: number) => {
    setName('');
    setPhone('');
    setRelation(relationSuggestions[0] || 'Mother');
    setPriority(nextPriority ?? contacts.length + 1);
    setEditingId(null);
    setErrors({});
  };

  const handleEditClick = (contact: TrustedContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelation(contact.relation);
    setPriority(contact.priority);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameError = validateContactName(name);
    const phoneError = validatePhoneNumber(phone);

    if (nameError || phoneError) {
      setErrors({
        name: nameError ?? undefined,
        phone: phoneError ?? undefined,
      });
      return;
    }

    const safePriority = Math.max(1, Math.min(99, Number(priority) || 1));

    if (editingId) {
      onUpdateContact({
        id: editingId,
        name: name.trim(),
        phone: phone.trim(),
        relation: relation.trim() || 'Trusted Contact',
        priority: safePriority,
        isSample: false,
      });
      resetForm(contacts.length + 1);
    } else {
      onAddContact({
        name: name.trim(),
        phone: phone.trim(),
        relation: relation.trim() || 'Trusted Contact',
        priority: safePriority,
        isSample: false,
      });
      resetForm(contacts.length + 2);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Trusted Contacts
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Add family members and nearby campus peers ordered by emergency priority.
          </p>
        </div>
        <p className="text-xs font-medium text-gray-500 tabular-nums">
          {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'} saved on server
        </p>
      </div>

      {/* Safety Circle Coverage Summary */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              hasFamilyCoverage ? 'text-emerald-600' : 'text-gray-400'
            }`}
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-gray-900">Family / Guardian</p>
            <p className="text-xs text-gray-600 mt-0.5">
              {hasFamilyCoverage ? 'Covered in your circle' : 'Add a parent or family member'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ShieldCheck
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              hasCampusCoverage ? 'text-emerald-600' : 'text-gray-400'
            }`}
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-gray-900">Campus / Hostel Peer</p>
            <p className="text-xs text-gray-600 mt-0.5">
              {hasCampusCoverage ? 'Nearby peer covered' : 'Add a roommate or campus friend'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-gray-900">Primary Contact</p>
            <p className="text-xs text-gray-600 mt-0.5 truncate">
              {contacts[0] ? `${contacts[0].name} (Priority ${contacts[0].priority})` : 'None set yet'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Contact Form */}
        <section
          aria-labelledby="contact-form-heading"
          className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-gray-100">
            <h2 id="contact-form-heading" className="font-display text-lg font-bold text-gray-900">
              {editingId ? 'Edit Trusted Contact' : 'Add Trusted Contact'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm()}
                className="text-xs font-semibold text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cancel Edit</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="e.g., Priya Sharma"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  errors.name
                    ? 'border-red-500 focus:ring-red-600'
                    : 'border-gray-300 focus:ring-red-600 focus:border-red-600'
                }`}
              />
              {errors.name && (
                <p id="contact-name-error" className="text-xs font-medium text-red-600 mt-1.5">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Phone Number <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="e.g., +91 98765 43210"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border font-mono text-sm text-gray-900 placeholder:font-sans placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-red-500 focus:ring-red-600'
                    : 'border-gray-300 focus:ring-red-600 focus:border-red-600'
                }`}
              />
              {errors.phone && (
                <p id="contact-phone-error" className="text-xs font-medium text-red-600 mt-1.5">
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="contact-relation"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Relationship
                </label>
                <input
                  id="contact-relation"
                  type="text"
                  list="relation-suggestions"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  placeholder="e.g., Mother, Roommate"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
                <datalist id="relation-suggestions">
                  {relationSuggestions.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="contact-priority"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Priority Rank (1 = First)
                </label>
                <input
                  id="contact-priority"
                  type="number"
                  min={1}
                  max={20}
                  value={priority}
                  onChange={(e) => setPriority(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-gray-300 font-mono text-sm text-gray-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                {editingId ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Save Contact Changes</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Add Trusted Contact</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Priority-Sorted Contact Cards */}
        <section aria-labelledby="contacts-list-heading" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="contacts-list-heading" className="font-display text-lg font-bold text-gray-900">
              Priority Contact List
            </h2>
            <span className="text-xs text-gray-500">Ordered by Priority 1 upward</span>
          </div>

          {contacts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-bold text-gray-900 mt-4">
                No trusted contacts yet
              </h3>
              <p className="text-sm text-gray-600 mt-1 max-w-sm mx-auto">
                Use the form on this page to add your parents, siblings, or trusted campus friends.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {contacts.map((contact, index) => (
                <article
                  key={contact.id}
                  className={`bg-white rounded-2xl border p-4 sm:p-5 transition-colors ${
                    editingId === contact.id ? 'border-red-400 ring-1 ring-red-200' : 'border-gray-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-full font-display font-bold text-sm flex items-center justify-center shrink-0 ${
                          index === 0 ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {getInitials(contact.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-500">
                          <span className={index === 0 ? 'text-red-600 font-semibold' : 'text-gray-700 font-semibold'}>
                            Priority {contact.priority}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{contact.relation || 'Trusted Contact'}</span>
                          {contact.isSample && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="text-red-600">Sample Entry</span>
                            </>
                          )}
                        </p>
                        <h3 className="font-display text-base sm:text-lg font-bold text-gray-900 truncate mt-0.5">
                          {contact.name}
                        </h3>
                        <p className="font-mono text-sm text-gray-700 tabular-nums mt-0.5">
                          {contact.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onMovePriority(contact.id, 'up')}
                          disabled={index === 0}
                          aria-label={`Increase priority for ${contact.name}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-35 transition-colors"
                        >
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMovePriority(contact.id, 'down')}
                          disabled={index === contacts.length - 1}
                          aria-label={`Decrease priority for ${contact.name}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-35 border-l border-gray-200 transition-colors"
                        >
                          <ArrowDown className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <a
                        href={formatTelHref(contact.phone)}
                        aria-label={`Call ${contact.name}`}
                        className="min-h-[40px] px-3.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Call</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleEditClick(contact)}
                        aria-label={`Edit ${contact.name}`}
                        className="min-h-[40px] min-w-[40px] px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestDeleteContact(contact)}
                        aria-label={`Delete ${contact.name}`}
                        className="min-h-[40px] min-w-[40px] px-3 rounded-xl border border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 text-red-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
