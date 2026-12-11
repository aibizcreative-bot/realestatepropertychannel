import { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createNotification, submitInquiryLead } from '../lib/firestoreService';

export function PropertyInquiryForm({
  propertyId,
  propertyTitle,
  assignedAgentId,
  defaultLocation,
}: {
  propertyId?: string;
  propertyTitle?: string;
  assignedAgentId?: string;
  defaultLocation?: string;
}) {
  const { firebaseUser, account } = useApp();

  const [fullName, setFullName] = useState(account?.fullName || '');
  const [email, setEmail] = useState(account?.email || firebaseUser?.email || '');
  const [mobile, setMobile] = useState(account?.mobile || '');
  const [preferredLocation, setPreferredLocation] = useState(defaultLocation || '');
  const [budgetRange, setBudgetRange] = useState('');
  const [contactMethod, setContactMethod] = useState<'mobile' | 'email' | 'viber' | 'whatsapp'>('mobile');
  const [message, setMessage] = useState(
    propertyTitle ? `I would like to request viewing details for "${propertyTitle}".` : ''
  );
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setError('Please confirm consent to share your inquiry details.');
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const realAgentId =
        assignedAgentId && !assignedAgentId.startsWith('sample-') ? assignedAgentId : undefined;

      await submitInquiryLead({
        propertyId,
        propertyTitle,
        assignedAgentId: realAgentId,
        buyerUserId: firebaseUser?.uid,
        fullName,
        email,
        mobile,
        preferredLocation,
        budgetRange,
        preferredContactMethod: contactMethod,
        message,
        consentGiven: true,
      });

      if (firebaseUser && realAgentId) {
        await createNotification({
          userId: realAgentId,
          title: 'New Property Inquiry',
          message: `${fullName} inquired about ${propertyTitle || 'a property'}.`,
          linkUrl: '/dashboard',
        }).catch(() => {});
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry. Please verify all fields.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl bg-[#F5F8FF] border border-blue-200 p-6 text-center space-y-2">
        <CheckCircle2 className="mx-auto h-8 w-8 text-[#0646B8]" />
        <h3 className="text-base font-bold text-[#071B45]">Inquiry Saved</h3>
        <p className="text-xs text-slate-600">
          Your property inquiry has been recorded in our CRM and routed to the listing representative.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 text-xs font-semibold text-[#0646B8] underline"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-[#E51B2A]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#071B45] mb-1">Full Name</label>
        <input
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Juan Dela Cruz"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#071B45] mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#071B45] mb-1">Mobile Number</label>
          <input
            required
            minLength={7}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="0917 000 0000"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          value={preferredLocation}
          onChange={(e) => setPreferredLocation(e.target.value)}
          placeholder="Preferred Location"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0646B8] focus:outline-none"
        />
        <input
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
          placeholder="Budget (e.g. ₱2M - ₱5M)"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0646B8] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#071B45] mb-1">Preferred Contact Method</label>
        <select
          value={contactMethod}
          onChange={(e) => setContactMethod(e.target.value as 'mobile' | 'email' | 'viber' | 'whatsapp')}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0646B8] focus:outline-none"
        >
          <option value="mobile">Mobile Call / SMS</option>
          <option value="viber">Viber</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
        </select>
      </div>

      <textarea
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tell us about your preferred viewing schedule or financing questions..."
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
      />

      <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 rounded border-slate-300"
        />
        <span>
          I consent to share my contact details with an authorized representative of REAL ESTATE PROPERTY CHANNEL.
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[#E51B2A] py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
      >
        {submitting ? 'Submitting Inquiry...' : "Let's Talk — Submit Inquiry"}
      </button>
    </form>
  );
}
