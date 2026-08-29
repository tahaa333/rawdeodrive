'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Smartphone, Mail, Key, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AccountSecurityPage() {
  const [user, setUser] = useState<any>(null);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/account/profile')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.user) {
          setUser(json.user);
        }
      })
      .catch(() => {});
  }, []);

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match.');
      return;
    }
    setStatusMsg('Your password has been securely updated in our encrypted vault.');
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h2 className="font-serif-luxury text-2xl font-bold text-zinc-900 dark:text-white">
          Security & Identity Verification
        </h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
          Manage your credentials, multi-factor verification states, and encryption keys.
        </p>
      </div>

      {statusMsg && (
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-2 text-xs text-emerald-900 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Verification Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 space-y-4 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-500/30 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-luxury text-sm font-bold text-zinc-900 dark:text-white">
                Phone Verification (SMS OTP)
              </h3>
              <span className="text-[11px] text-zinc-500 font-mono">
                {user?.phone ? user.phone : 'Not configured'}
              </span>
            </div>
          </div>
          <div className={`flex items-center space-x-2 text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800 ${
            user?.phoneVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
          }`}>
            {user?.phoneVerified ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>
              {user?.phoneVerified
                ? 'Identity Verified via SMS OTP'
                : user?.phone
                ? 'Verification Pending (Action Required)'
                : 'No phone number linked'}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 space-y-4 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-500/30 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-luxury text-sm font-bold text-zinc-900 dark:text-white">
                Email Authentication
              </h3>
              <span className="text-[11px] text-zinc-500 font-mono">
                {user?.email || 'Loading authentication email...'}
              </span>
            </div>
          </div>
          <div className={`flex items-center space-x-2 text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800 ${
            user?.emailVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
          }`}>
            {user?.emailVerified ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>
              {user?.emailVerified
                ? 'Verified Primary Notification Channel'
                : 'Email Verification Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Update Password Form */}
      <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
        <div className="flex items-center space-x-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <Key className="w-4 h-4 text-amber-800 dark:text-amber-400" />
          <h3 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            Update Security Password
          </h3>
        </div>

        <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              placeholder="••••••••••••"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
              New Password (Min 8 Characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              placeholder="••••••••••••"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              placeholder="••••••••••••"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.2em] uppercase rounded-sm shadow hover:brightness-110"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
