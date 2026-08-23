import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import prisma from '@/lib/db/prisma';

const CUSTOMER_JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'rdd_super_secret_session_key_jwt_development_982347102934871'
);

const ADMIN_JWT_SECRET = new TextEncoder().encode(
  process.env.ADMIN_SECRET || 'rdd_admin_auth_session_key_production_grade_5819384729104'
);

export interface CustomerSession {
  userId: string;
  email: string;
  name: string;
  role: 'CUSTOMER';
  phoneVerified: boolean;
  emailVerified: boolean;
}

export interface AdminSession {
  adminId: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'STORE_MANAGER' | 'SUPPORT';
}

export class AuthService {
  /**
   * Hash a plain password using bcrypt with salt rounds
   */
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  /**
   * Verify a password against its bcrypt hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Issue signed JWT for Customer
   */
  static async createCustomerToken(payload: CustomerSession): Promise<string> {
    return new SignJWT({ ...payload })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('30d')
      .sign(CUSTOMER_JWT_SECRET);
  }

  /**
   * Verify signed JWT for Customer
   */
  static async verifyCustomerToken(token: string): Promise<CustomerSession | null> {
    try {
      const { payload } = await jwtVerify(token, CUSTOMER_JWT_SECRET);
      return payload as unknown as CustomerSession;
    } catch {
      return null;
    }
  }

  /**
   * Issue signed JWT for Admin
   */
  static async createAdminToken(payload: AdminSession): Promise<string> {
    return new SignJWT({ ...payload })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('12h')
      .sign(ADMIN_JWT_SECRET);
  }

  /**
   * Verify signed JWT for Admin
   */
  static async verifyAdminToken(token: string): Promise<AdminSession | null> {
    try {
      const { payload } = await jwtVerify(token, ADMIN_JWT_SECRET);
      return payload as unknown as AdminSession;
    } catch {
      return null;
    }
  }

  /**
   * Retrieve active Customer Session from cookies (Server Components / API Routes)
   */
  static async getCustomerSession(): Promise<CustomerSession | null> {
    try {
      const cookieStore = cookies();
      const token = cookieStore.get('rdd_customer_token')?.value;
      if (!token) return null;
      return await this.verifyCustomerToken(token);
    } catch {
      return null;
    }
  }

  /**
   * Retrieve active Admin Session from cookies
   */
  static async getAdminSession(): Promise<AdminSession | null> {
    try {
      const cookieStore = cookies();
      const token = cookieStore.get('rdd_admin_token')?.value;
      if (!token) return null;
      return await this.verifyAdminToken(token);
    } catch {
      return null;
    }
  }
}

export default AuthService;
