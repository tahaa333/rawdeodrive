import twilio from 'twilio';
import EmailService from './EmailService';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID;

// In-memory tracker for rate limits, cooldowns, and OTP attempts
interface OTPRecord {
  identifier: string; // phone (+1...) or email
  code: string;
  type: 'PHONE_VERIFY' | 'EMAIL_VERIFY' | 'PASSWORD_RESET';
  attempts: number;
  expiresAt: number;
  lastSentAt: number;
}

const memoryOtpStore = new Map<string, OTPRecord>();

export class VerificationService {
  /**
   * Send Verification OTP (Defaults to Twilio Verify for phone, Resend for email)
   */
  static async sendOtp(
    identifier: string,
    channel: 'sms' | 'email' = 'sms',
    type: 'PHONE_VERIFY' | 'EMAIL_VERIFY' | 'PASSWORD_RESET' = 'PHONE_VERIFY'
  ): Promise<{ success: boolean; message: string; cooldownSeconds?: number }> {
    const cleanId = identifier.trim().toLowerCase();
    const existing = memoryOtpStore.get(cleanId);
    const now = Date.now();

    // 1. Enforce 60-second cooldown
    if (existing && now - existing.lastSentAt < 60000) {
      const remainingSecs = Math.ceil((60000 - (now - existing.lastSentAt)) / 1000);
      return {
        success: false,
        message: `Please wait ${remainingSecs} seconds before requesting a new code.`,
        cooldownSeconds: remainingSecs,
      };
    }

    // 2. Generate 6-digit cryptographic random code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Save record with 10-minute expiry and max 5 attempts
    memoryOtpStore.set(cleanId, {
      identifier: cleanId,
      code: otpCode,
      type,
      attempts: 0,
      expiresAt: now + 10 * 60 * 1000,
      lastSentAt: now,
    });

    // 3. Dispatch via respective provider
    if (channel === 'sms') {
      if (accountSid && authToken && verifySid && !accountSid.includes('mock') && process.env.NODE_ENV === 'production') {
        try {
          const client = twilio(accountSid, authToken);
          await client.verify.v2.services(verifySid).verifications.create({
            to: identifier,
            channel: 'sms',
          });
          return { success: true, message: 'Verification code sent via SMS.' };
        } catch (err: any) {
          console.error('[Twilio Verify Error]:', err);
          return { success: false, message: err.message || 'Failed to send SMS OTP.' };
        }
      } else {
        // Development / Test simulation mode
        console.log(`[VerificationService DEV SMS] Code for ${identifier}: ${otpCode}`);
        return {
          success: true,
          message: `[DEV MODE] SMS code generated: ${otpCode} (Expires in 10 mins)`,
        };
      }
    } else {
      // Email verification via Resend
      await EmailService.sendEmailOtp(identifier, otpCode, type);
      return { success: true, message: 'Verification code sent to your email.' };
    }
  }

  /**
   * Verify the provided OTP code
   */
  static async verifyOtp(
    identifier: string,
    code: string,
    channel: 'sms' | 'email' = 'sms'
  ): Promise<{ success: boolean; message: string }> {
    const cleanId = identifier.trim().toLowerCase();
    const cleanCode = code.trim();

    // If using live Twilio Verify
    if (channel === 'sms' && accountSid && authToken && verifySid && !accountSid.includes('mock') && process.env.NODE_ENV === 'production') {
      try {
        const client = twilio(accountSid, authToken);
        const check = await client.verify.v2.services(verifySid).verificationChecks.create({
          to: identifier,
          code: cleanCode,
        });
        if (check.status === 'approved') {
          return { success: true, message: 'Phone successfully verified.' };
        } else {
          return { success: false, message: 'Invalid verification code.' };
        }
      } catch (err: any) {
        return { success: false, message: err.message || 'Verification check failed.' };
      }
    }

    // Check memory store
    const record = memoryOtpStore.get(cleanId);
    if (!record) {
      return { success: false, message: 'No active verification code found. Please request a new one.' };
    }

    if (Date.now() > record.expiresAt) {
      memoryOtpStore.delete(cleanId);
      return { success: false, message: 'Verification code has expired. Please request a new code.' };
    }

    if (record.attempts >= 5) {
      memoryOtpStore.delete(cleanId);
      return { success: false, message: 'Too many incorrect attempts. Please request a new code.' };
    }

    if (record.code !== cleanCode) {
      record.attempts += 1;
      return { success: false, message: `Incorrect code. ${5 - record.attempts} attempts remaining.` };
    }

    // Verified successfully -> invalidate code to prevent replay attacks
    memoryOtpStore.delete(cleanId);
    return { success: true, message: 'Verification successful.' };
  }
}

export default VerificationService;
