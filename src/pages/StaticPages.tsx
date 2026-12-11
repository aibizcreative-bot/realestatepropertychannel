import { Building2, ShieldCheck, Video, Users, Mail, Phone, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PropertyInquiryForm } from '../components/PropertyInquiryForm';

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-12">
        <div className="mx-auto max-w-5xl px-4 lg:px-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
            About REAL ESTATE PROPERTY CHANNEL
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Your Dream Home is Just a Click Away!
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl leading-relaxed">
            Smarter Search. Easier Buying. Better Living. We unite verified real estate listings, full walkthrough videos, 360-degree virtual house tours, live property selling, and AI-guided discovery in one platform.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 lg:px-6 space-y-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-2">
            <Video className="h-6 w-6 text-[#0646B8]" />
            <h2 className="text-lg font-bold text-[#071B45]">Video-First Property Discovery</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Instead of guessing from cropped photos, buyers inspect full architectural walkthroughs, neighborhood context, and live hosted Q&amp;A sessions.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-2">
            <ShieldCheck className="h-6 w-6 text-[#0646B8]" />
            <h2 className="text-lg font-bold text-[#071B45]">Transparent Broker &amp; Developer Profiles</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Licensed real estate brokers, salespersons, and developers manage listings, verify credentials, and respond to inquiries inside a unified CRM.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-2">
            <Building2 className="h-6 w-6 text-[#0646B8]" />
            <h2 className="text-lg font-bold text-[#071B45]">Nationwide Inventory Categories</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Covers 12 property types from House and Lot, Condominium, and Townhouse homes to Residential, Agricultural, Commercial, Industrial, and Foreclosed assets.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-2">
            <Users className="h-6 w-6 text-[#0646B8]" />
            <h2 className="text-lg font-bold text-[#071B45]">Active Buyer &amp; Broker Community</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Buyers, OFW families, and industry professionals exchange due-diligence insights, financing checklists, and market updates.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#071B45] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold">Ready to explore homes or list inventory?</h3>
            <p className="text-xs text-blue-200 mt-1">
              Browse available properties or create your advisor account today.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="rounded-lg bg-[#1677F2] px-4 py-2.5 text-xs font-bold text-white"
            >
              Browse Properties
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="rounded-lg bg-[#E51B2A] px-4 py-2.5 text-xs font-bold text-white"
            >
              Let&apos;s Talk
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { platformSettings } = useApp();

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-12">
        <div className="mx-auto max-w-6xl px-4 lg:px-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
            Let&apos;s Talk — Advisory &amp; Support
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Connect With REAL ESTATE PROPERTY CHANNEL</h1>
          <p className="text-sm text-blue-100 max-w-2xl">
            Request a guided property viewing, inquire about listing partnerships, or speak directly with a licensed advisor.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-6 grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#071B45]">Contact Channels</h2>
            <div className="space-y-3 text-sm text-slate-700">
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#0646B8] shrink-0" />
                <span>{platformSettings.contactEmail}</span>
              </p>
              <p className="flex items-center gap-3 font-mono tabular-nums">
                <Phone className="h-4 w-4 text-[#0646B8] shrink-0" />
                <span>{platformSettings.contactPhone}</span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#0646B8] shrink-0 mt-0.5" />
                <span>{platformSettings.officeAddress}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#071B45] mb-4">Send an Inquiry</h2>
          <PropertyInquiryForm />
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F5F8FF] py-12 pb-24">
      <div className="mx-auto max-w-4xl px-4 lg:px-6 rounded-2xl bg-white border border-slate-200 p-8 space-y-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071B45]">Terms and Conditions</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          REAL ESTATE PROPERTY CHANNEL provides an online marketplace and video channel connecting property buyers, sellers, licensed real estate brokers, and developers.
        </p>
        <section className="space-y-2 text-sm text-slate-700">
          <h2 className="font-bold text-[#071B45]">1. Listing Accuracy &amp; Demonstration Records</h2>
          <p>
            Agents and developers are responsible for the accuracy of prices, floor/lot dimensions, titles, and media submitted to the platform. Records explicitly marked as SAMPLE DATA are for platform demonstration only and do not constitute active offers for sale or lease.
          </p>
        </section>
        <section className="space-y-2 text-sm text-slate-700">
          <h2 className="font-bold text-[#071B45]">2. User Accounts &amp; Conduct</h2>
          <p>
            Users must provide accurate contact details and abide by moderation rules in Community posts, Video comments, and Live chat rooms. Accounts violating platform standards may be suspended by administrators.
          </p>
        </section>
        <section className="space-y-2 text-sm text-slate-700">
          <h2 className="font-bold text-[#071B45]">3. AI Assistant Guidance</h2>
          <p>
            The AI Real Estate Agent assists buyers in discovering inventory present on the platform. All final pricing, contract terms, and reservation agreements must be verified directly with the assigned licensed broker or developer.
          </p>
        </section>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5F8FF] py-12 pb-24">
      <div className="mx-auto max-w-4xl px-4 lg:px-6 rounded-2xl bg-white border border-slate-200 p-8 space-y-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071B45]">Privacy Policy</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          REAL ESTATE PROPERTY CHANNEL respects your privacy and handles personal data in accordance with the Philippine Data Privacy Act of 2012 (Republic Act No. 10173).
        </p>
        <section className="space-y-2 text-sm text-slate-700">
          <h2 className="font-bold text-[#071B45]">1. Information Collected</h2>
          <p>
            When you create an account, submit a property inquiry, or message an agent, we collect your name, email address, mobile number, and property preferences solely with your explicit consent.
          </p>
        </section>
        <section className="space-y-2 text-sm text-slate-700">
          <h2 className="font-bold text-[#071B45]">2. Access &amp; Protection</h2>
          <p>
            Inquiry records and direct messages are strictly protected by database security rules so only you, the assigned listing representative, and authorized platform administrators can view your details.
          </p>
        </section>
      </div>
    </div>
  );
}
