'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Client Inquiry',
    message: '',
    honeypot: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit inquiry.');
      }

      setSuccessMsg(data.message);
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: 'Client Inquiry',
        message: '',
        honeypot: '',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Submission error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center space-y-3 mb-16">
          <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-semibold">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Direct Concierge</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            CONTACT RAWdeoDRIVE™
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light max-w-xl mx-auto">
            Our private customer concierge is at your service regarding formulations, ritual recommendations, and order inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Company Info Box (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-8 space-y-8 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
            <div>
              <h2 className="font-serif-luxury text-2xl font-bold text-zinc-900 dark:text-white mb-2">
                Executive Headquarters
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
                RAWdeoDRIVE™ Creative Health Culture LLC. Direct United States formulation & fulfillment laboratory.
              </p>
            </div>

            <div className="space-y-6 text-xs text-zinc-700 dark:text-zinc-300">
              <div className="flex items-start space-x-4">
                <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-300/60 dark:border-zinc-800 rounded text-amber-800 dark:text-amber-400 flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-bold block tracking-wider">
                    Concierge Support Email
                  </span>
                  <a href="mailto:concierge@rawdeodrive.com" className="text-amber-800 dark:text-amber-300 hover:underline font-medium">
                    concierge@rawdeodrive.com
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-300/60 dark:border-zinc-800 rounded text-amber-800 dark:text-amber-400 flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-bold block tracking-wider">
                    Client Hotline
                  </span>
                  <span className="text-zinc-900 dark:text-white font-medium">+1 (800) 555-RAWDEO (US Direct)</span>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-300/60 dark:border-zinc-800 rounded text-amber-800 dark:text-amber-400 flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-bold block tracking-wider">
                    Corporate Address
                  </span>
                  <span className="text-zinc-900 dark:text-white font-medium leading-relaxed">
                    Beverly Hills, California · United States
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#FAF6EE] dark:bg-zinc-950 border border-amber-500/20 dark:border-zinc-800 rounded text-[11px] text-zinc-600 dark:text-zinc-400">
              <strong className="text-amber-800 dark:text-amber-400 uppercase tracking-widest block mb-1">
                Concierge Hours:
              </strong>
              Monday – Friday: 9:00 AM – 6:00 PM EST<br />
              Orders dispatch daily from Monday through Friday.
            </div>
          </div>

          {/* Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/40 dark:border-amber-500/30 rounded-lg p-8 space-y-6 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
            <h2 className="font-serif-luxury text-xl font-bold text-gold-gradient uppercase tracking-wider">
              Send a Secure Message
            </h2>

            {successMsg && (
              <div className="p-4 bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-500/40 rounded flex items-center space-x-3 text-xs text-emerald-900 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 bg-red-100 dark:bg-red-950/50 border border-red-500/40 rounded flex items-center space-x-3 text-xs text-red-900 dark:text-red-300">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Spam Honeypot */}
              <input
                type="text"
                name="honeypot"
                value={form.honeypot}
                onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Victoria Sterling"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Your Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="v.sterling@luxurymail.com"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 (555) 019-2834"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                    Inquiry Subject
                  </label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Client Inquiry">General Client Inquiry</option>
                    <option value="Order Tracking & Logistics">Order Tracking & Logistics</option>
                    <option value="Product Formulation & Rituals">Product Formulation & Rituals</option>
                    <option value="Press & VIP Partnerships">Press & VIP Partnerships</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                  Message / Details *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How may our concierge assist your wellness ritual today?"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded p-3.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <span>TRANSMITTING MESSAGE...</span>
                ) : (
                  <>
                    <span>TRANSMIT MESSAGE</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
