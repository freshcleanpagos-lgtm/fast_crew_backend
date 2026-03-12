import type { EmailSenderPort } from '../ports/email-sender.port';
import { RequestPasswordResetUseCase } from './request-password-reset.use-case';
import type { PasswordResetTokenStorePort } from '../ports/password-reset-token-store.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';

describe('RequestPasswordResetUseCase', () => {
  const userAuthReader: jest.Mocked<UserAuthReaderPort> = {
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findByIdentifier: jest.fn(),
    findByReferralCode: jest.fn(),
  };

  const secretHasher: jest.Mocked<SecretHasherPort> = {
    hash: jest.fn(),
    matches: jest.fn(),
  };

  const emailSender: jest.Mocked<EmailSenderPort> = {
    send: jest.fn(),
  };

  const resetTokenStore: jest.Mocked<PasswordResetTokenStorePort> = {
    createToken: jest.fn(),
    findByTokenHash: jest.fn(),
    consumeToken: jest.fn(),
    invalidateActiveTokensForUser: jest.fn(),
  };

  const makeUseCase = () =>
    new RequestPasswordResetUseCase(
      userAuthReader as UserAuthReaderPort,
      emailSender as EmailSenderPort,
      secretHasher as SecretHasherPort,
      resetTokenStore as PasswordResetTokenStorePort,
    );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns generic response when user does not exist', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByEmail.mockResolvedValue(null);

    const result = await useCase.execute({ email: 'missing@fastcrew.com' });

    expect(result.message).toContain('If the account exists');
    expect(resetTokenStore.createToken).not.toHaveBeenCalled();
  });

  it('creates token when user exists', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByEmail.mockResolvedValue({
      id: 'u1',
      email: 'client@fastcrew.com',
      username: 'client',
      referralCode: 'FC12345678',
      passwordHash: 'hash',
      role: 'CUSTOMER',
      isAccountVerified: true,
    });
    secretHasher.hash.mockReturnValue('token-hash');
    resetTokenStore.createToken.mockResolvedValue({
      id: 'r1',
      userId: 'u1',
      tokenHash: 'token-hash',
      expiresAt: new Date(Date.now() + 1_000),
      consumedAt: null,
    });

    const result = await useCase.execute({ email: 'client@fastcrew.com' });

    expect(resetTokenStore.invalidateActiveTokensForUser).toHaveBeenCalledWith('u1');
    expect(resetTokenStore.createToken).toHaveBeenCalled();
    expect(emailSender.send).toHaveBeenCalled();
    expect(result.requestId).toBe('r1');
  });
});
