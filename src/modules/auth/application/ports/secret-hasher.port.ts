export interface SecretHasherPort {
  hash(secret: string): string;
  matches(secret: string, hash: string): boolean;
}
