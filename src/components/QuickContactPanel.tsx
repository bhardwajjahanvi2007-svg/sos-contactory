import { Phone, MessageSquare, UserPlus, Shield } from 'lucide-react';
import { HelplineOption, TrustedContact } from '../types/sos';
import { formatTelHref, getInitials } from '../utils/sosHelpers';

interface QuickContactPanelProps {
  contacts: TrustedContact[];
  helplines: HelplineOption[];
  onNavigateContacts: () => void;
  onRequestSmsConfirm: (contact: TrustedContact) => void;
}

export function QuickContactPanel({
  contacts,
  helplines,
  onNavigateContacts,
  onRequestSmsConfirm,
}: QuickContactPanelProps) {
  const topContacts = contacts.slice(0, 4);

  return (
    <section
      aria-labelledby="quick-contact-heading"
      className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div>
            <h2 id="quick-contact-heading" className="font-display text-lg font-bold text-gray-900">
              Quick Contact Panel
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Priority family &amp; friends · Direct call or SMS draft
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateContacts}
            className="text-xs font-semibold text-red-600 hover:text-red-700 whitespace-nowrap shrink-0 min-h-[36px] px-2.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            Manage All
          </button>
        </div>

        {topContacts.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-gray-600">No trusted contacts added yet.</p>
            <button
              type="button"
              onClick={onNavigateContacts}
              className="mt-3 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add Trusted Contact</span>
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 mt-1">
            {topContacts.map((contact, idx) => (
              <li key={contact.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-red-50 text-red-700 font-display font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(contact.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-gray-400 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <p className="text-sm font-semibold text-gray-900 truncate">{contact.name}</p>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {contact.relation || 'Trusted Contact'}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{contact.phone}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRequestSmsConfirm(contact)}
                    aria-label={`Prepare SMS to ${contact.name}`}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-gray-600" aria-hidden="true" />
                    <span className="hidden sm:inline">SMS</span>
                  </button>
                  <a
                    href={formatTelHref(contact.phone)}
                    aria-label={`Call ${contact.name}`}
                    className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>Call</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Campus & National Emergency Helplines */}
      <div className="mt-5 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
          <h3 className="text-xs font-semibold text-gray-900">
            Emergency Helplines (Direct Dial Only)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {helplines.map((helpline) => (
            <a
              key={helpline.number}
              href={formatTelHref(helpline.number)}
              className="flex items-center justify-between sm:flex-col sm:items-start gap-1 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors min-h-[44px]"
            >
              <div>
                <p className="text-xs font-semibold text-gray-900">{helpline.label}</p>
                <p className="text-[11px] text-gray-500">{helpline.note}</p>
              </div>
              <span className="font-mono text-sm font-bold text-red-600 tabular-nums">
                {helpline.number}
              </span>
            </a>
          ))}
        </div>
        <p className="text-[11px] text-gray-500 mt-2.5 leading-relaxed">
          Calling opens your device dialer directly. CampusSOS never auto-dispatches emergency services.
        </p>
      </div>
    </section>
  );
}
