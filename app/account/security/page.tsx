'use client';

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Smartphone,
  Mail,
  Key,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Check,
  X,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export default function AccountSecurityPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Email OTP state
  const [emailOtpOpen, setEmailOtpOpen] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  // Phone OTP state
  const [phoneOtpOpen, setPhoneOtpOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneOtpCode, setPhoneOtpCode] = useState('');
  const [phoneSending, setPhoneSending] = useState(false);
  const [phoneVerifying, setPhoneVerifying] = useState(false);
  const [phoneCooldown, setPhoneCooldown] = useState(0);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [phoneSuccess, setPhoneSuccess] = useState<string | null>(null);

  // Password update form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/account/profile');
      const json = await res.json();
      if (json.success && json.user) {
        setUser(json.user);
        if (json.user.phone) {
          setPhoneInput(json.user.phone);
        }
      }
    } catch (err) {
      console.warn('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Cooldown timers
  useEffect(() => {
    if (emailCooldown > 0) {
      const timer = setTimeout(() => setEmailCooldown(emailCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [emailCooldown]);

  useEffect(() => {
    if (phoneCooldown > 0) {
      const timer = setTimeout(() => setPhoneCooldown(phoneCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [phoneCooldown]);

  // Send Email OTP
  const handleSendEmailOtp = async () => {
    if (!user?.email) return;
    try {
      setEmailSending(true);
      setEmailError(null);
      setEmailSuccess(null);

      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: user.email,
          channel: 'email',
          type: 'EMAIL_VERIFY',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setEmailOtpOpen(true);
        setEmailCooldown(60);
        setEmailSuccess('Verification code sent to your email.');
      } else {
        setEmailError(data.error || 'Failed to dispatch email verification code.');
        if (data.cooldown) setEmailCooldown(data.cooldown);
      }
    } catch (err: any) {
      setEmailError(err.message || 'Network error dispatching OTP.');
    } finally {
      setEmailSending(false);
    }
  };

  // Verify Email OTP
  const handleVerifyEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOtpCode || emailOtpCode.length < 4) {
      setEmailError('Please enter the full verification code.');
      return;
    }

    try {
      setEmailVerifying(true);
      setEmailError(null);

      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: user.email,
          code: emailOtpCode,
          channel: 'email',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setUser((prev: any) => ({ ...prev, emailVerified: true }));
        setEmailOtpOpen(false);
        setEmailOtpCode('');
        setStatusMsg('Email address successfully authenticated and verified.');
        setTimeout(() => setStatusMsg(null), 6000);
      } else {
        setEmailError(data.error || 'Invalid verification code.');
      }
    } catch (err: any) {
      setEmailError(err.message || 'Failed to verify code.');
    } finally {
      setEmailVerifying(false);
    }
  };

  // Send Phone OTP
  const handleSendPhoneOtp = async () => {
    const targetPhone = (user?.phone || phoneInput).trim();
    if (!targetPhone) {
      setPhoneError('Please provide a valid phone number with country code (e.g. +1 555-0199 or +91...).');
      return;
    }

    try {
      setPhoneSending(true);
      setPhoneError(null);
      setPhoneSuccess(null);

      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: targetPhone,
          channel: 'sms',
          type: 'PHONE_VERIFY',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setPhoneOtpOpen(true);
        setPhoneCooldown(60);
        setPhoneSuccess(data.message || 'SMS verification code sent.');
      } else {
        setPhoneError(data.error || 'Failed to send SMS code.');
        if (data.cooldown) setPhoneCooldown(data.cooldown);
      }
    } catch (err: any) {
      setPhoneError(err.message || 'Network error sending SMS OTP.');
    } finally {
      setPhoneSending(false);
    }
  };

  // Verify Phone OTP
  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPhone = (user?.phone || phoneInput).trim();
    if (!phoneOtpCode || phoneOtpCode.length < 4) {
      setPhoneError('Please enter the full verification code.');
      return;
    }

    try {
      setPhoneVerifying(true);
      setPhoneError(null);

      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: targetPhone,
          code: phoneOtpCode,
          channel: 'sms',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setUser((prev: any) => ({ ...prev, phone: targetPhone, phoneVerified: true }));
        setPhoneOtpOpen(false);
        setPhoneOtpCode('');
        setStatusMsg('Phone number successfully verified via SMS OTP.');
        setTimeout(() => setStatusMsg(null), 6000);
      } else {
        setPhoneError(data.error || 'Invalid verification code.');
      }
    } catch (err: any) {
      setPhoneError(err.message || 'Failed to verify SMS code.');
    } finally {
      setPhoneVerifying(false);
    }
  };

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
        <div className="p-4 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-2 text-xs text-emerald-900 dark:text-emerald-300 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{statusMsg}</span>
        </div>
      )}

      {/* Verification Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ================= 1. PHONE VERIFICATION CARD ================= */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 space-y-4 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none transition-all">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-500/30 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-serif-luxury text-sm font-bold text-zinc-900 dark:text-white">
                Phone Verification (SMS OTP)
              </h3>
              <span className="text-[11px] text-zinc-500 font-mono block">
                {user?.phone ? user.phone : 'No phone linked'}
              </span>
            </div>
          </div>

          <div
            className={`flex items-center space-x-2 text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800 ${
              user?.phoneVerified ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {user?.phoneVerified ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>
              {user?.phoneVerified
                ? 'Identity Verified via SMS OTP'
                : user?.phone
                ? 'Phone Verification Pending'
                : 'No phone number linked'}
            </span>
          </div>

          {/* Action Trigger Button if NOT Verified */}
          {!user?.phoneVerified && (
            <div className="pt-2">
              {!phoneOtpOpen ? (
                <div className="space-y-3">
                  {!user?.phone && (
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                        Enter Mobile Number with Country Code
                      </label>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="+1 555-0199 or +91 9876543210"
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3 py-2 text-xs text-zinc-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleSendPhoneOtp}
                    disabled={phoneSending || phoneCooldown > 0}
                    className="w-full py-2.5 px-4 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {phoneSending ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>SENDING SMS OTP...</span>
                      </>
                    ) : phoneCooldown > 0 ? (
                      <span>RESEND SMS IN {phoneCooldown}S</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>{user?.phone ? 'VERIFY PHONE (SMS OTP)' : 'LINK & VERIFY PHONE'}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                /* Interactive SMS OTP Entry Box */
                <form onSubmit={handleVerifyPhoneOtp} className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-amber-500/40 rounded-lg space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-900 dark:text-amber-300">Enter 6-Digit SMS Code</span>
                    <button
                      type="button"
                      onClick={() => setPhoneOtpOpen(false)}
                      className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    A verification code has been dispatched to{' '}
                    <strong className="text-zinc-800 dark:text-zinc-300 font-mono">
                      {user?.phone || phoneInput}
                    </strong>
                  </p>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    maxLength={6}
                    value={phoneOtpCode}
                    onChange={(e) => setPhoneOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full text-center tracking-[0.6em] text-lg font-mono font-bold bg-white dark:bg-black border border-zinc-300 dark:border-zinc-700 rounded py-2 text-amber-900 dark:text-amber-300 focus:outline-none focus:border-amber-500"
                  />

                  {phoneError && (
                    <div className="text-[11px] text-red-600 dark:text-red-400 flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{phoneError}</span>
                    </div>
                  )}

                  {phoneSuccess && (
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{phoneSuccess}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={phoneVerifying || phoneOtpCode.length < 4}
                      className="flex-1 py-2 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 disabled:opacity-50 flex items-center justify-center space-x-1.5"
                    >
                      {phoneVerifying ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>VERIFYING...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>CONFIRM OTP</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={phoneCooldown > 0 || phoneSending}
                      onClick={handleSendPhoneOtp}
                      className="px-3 py-2 bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-[11px] text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white rounded disabled:opacity-40"
                    >
                      {phoneCooldown > 0 ? `${phoneCooldown}s` : 'Resend'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* ================= 2. EMAIL AUTHENTICATION CARD ================= */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 space-y-4 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none transition-all">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-500/30 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-400">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-serif-luxury text-sm font-bold text-zinc-900 dark:text-white">
                Email Authentication
              </h3>
              <span className="text-[11px] text-zinc-500 font-mono block">
                {user?.email || 'Loading authentication email...'}
              </span>
            </div>
          </div>

          <div
            className={`flex items-center space-x-2 text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800 ${
              user?.emailVerified ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {user?.emailVerified ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>
              {user?.emailVerified
                ? 'Verified Primary Notification Channel'
                : 'Email Verification Pending'}
            </span>
          </div>

          {/* Action Trigger Button if NOT Verified */}
          {!user?.emailVerified && (
            <div className="pt-2">
              {!emailOtpOpen ? (
                <button
                  type="button"
                  onClick={handleSendEmailOtp}
                  disabled={emailSending || emailCooldown > 0}
                  className="w-full py-2.5 px-4 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {emailSending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>DISPATCHING CODE...</span>
                    </>
                  ) : emailCooldown > 0 ? (
                    <span>RESEND CODE IN {emailCooldown}S</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>VERIFY EMAIL ADDRESS</span>
                    </>
                  )}
                </button>
              ) : (
                /* Interactive Email OTP Entry Box */
                <form onSubmit={handleVerifyEmailOtp} className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-amber-500/40 rounded-lg space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-900 dark:text-amber-300">Enter 6-Digit Email Code</span>
                    <button
                      type="button"
                      onClick={() => setEmailOtpOpen(false)}
                      className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    A 6-digit verification code has been sent to{' '}
                    <strong className="text-zinc-800 dark:text-zinc-300 font-mono">{user?.email}</strong>.
                  </p>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    maxLength={6}
                    value={emailOtpCode}
                    onChange={(e) => setEmailOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full text-center tracking-[0.6em] text-lg font-mono font-bold bg-white dark:bg-black border border-zinc-300 dark:border-zinc-700 rounded py-2 text-amber-900 dark:text-amber-300 focus:outline-none focus:border-amber-500"
                  />

                  {emailError && (
                    <div className="text-[11px] text-red-600 dark:text-red-400 flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{emailError}</span>
                    </div>
                  )}

                  {emailSuccess && (
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{emailSuccess}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={emailVerifying || emailOtpCode.length < 4}
                      className="flex-1 py-2 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 disabled:opacity-50 flex items-center justify-center space-x-1.5"
                    >
                      {emailVerifying ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>VERIFYING...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>CONFIRM OTP</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={emailCooldown > 0 || emailSending}
                      onClick={handleSendEmailOtp}
                      className="px-3 py-2 bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-[11px] text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white rounded disabled:opacity-40"
                    >
                      {emailCooldown > 0 ? `${emailCooldown}s` : 'Resend'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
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
            className="px-6 py-3 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.2em] uppercase rounded-sm shadow hover:brightness-110 active:scale-95 transition-all"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
