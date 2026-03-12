import { Injectable } from '@nestjs/common';
import { createCipheriv, createHash, randomBytes } from 'node:crypto';
import type { FieldCipherPort } from '../../application/ports/field-cipher.port';

@Injectable()
export class Aes256GcmFieldCipherAdapter implements FieldCipherPort {
  private readonly key: Buffer;

  constructor() {
    const source = process.env.BANK_DATA_ENCRYPTION_KEY || process.env.JWT_ACCESS_SECRET || 'fast-crew-dev-key';
    this.key = createHash('sha256').update(source).digest();
  }

  encrypt(value: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv);
    const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }
}
