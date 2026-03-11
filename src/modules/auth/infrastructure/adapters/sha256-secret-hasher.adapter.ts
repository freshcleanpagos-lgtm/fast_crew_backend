import { Injectable } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { SecretHasherPort } from '../../application/ports/secret-hasher.port';

@Injectable()
export class Sha256SecretHasherAdapter implements SecretHasherPort {
  private readonly pepper: string;

  constructor() {
    this.pepper = process.env.OTP_SECRET_PEPPER || process.env.JWT_ACCESS_SECRET || 'fast-crew-dev-pepper';
  }

  hash(secret: string): string {
    return createHmac('sha256', this.pepper).update(secret).digest('hex');
  }

  matches(secret: string, hash: string): boolean {
    const computed = this.hash(secret);
    const a = Buffer.from(computed, 'utf8');
    const b = Buffer.from(hash, 'utf8');

    if (a.length !== b.length) {
      return false;
    }

    return timingSafeEqual(a, b);
  }
}
