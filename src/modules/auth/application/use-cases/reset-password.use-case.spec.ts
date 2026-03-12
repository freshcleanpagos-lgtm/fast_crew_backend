import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ResetPasswordUseCase } from './reset-password.use-case';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { PasswordResetTokenStorePort } from '../ports/password-reset-token-store.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';

describe('ResetPasswordUseCase', () => {
  const secretHasher: jest.Mocked<SecretHasherPort> = {
    hash: jest.fn(),
    matches: jest.fn(),
  };

  const resetTokenStore: jest.Mocked<PasswordResetTokenStorePort> = {
    createToken: jest.fn(),
    findByTokenHash: jest.fn(),
    consumeToken: jest.fn(),
    invalidateActiveTokensForUser: jest.fn(),
  };

  const passwordHasher: jest.Mocked<PasswordHasherPort> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const userAuthWriter: jest.Mocked<UserAuthWriterPort> = {
    createUser: jest.fn(),
    updatePassword: jest.fn(),
    markAccountVerified: jest.fn(),
    deleteById: jest.fn(),
    updateProfile: jest.fn(),
  };

  const makeUseCase = () =>
    new ResetPasswordUseCase(
      secretHasher as SecretHasherPort,
      resetTokenStore as PasswordResetTokenStorePort,
      passwordHasher as PasswordHasherPort,
      userAuthWriter as UserAuthWriterPort,
    );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('throws when passwords do not match', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({
        token: 'abc',
        newPassword: 'Secret123!',
        confirmPassword: 'Secret123?',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws when token does not exist', async () => {
    const useCase = makeUseCase();
    secretHasher.hash.mockReturnValue('hash');
    resetTokenStore.findByTokenHash.mockResolvedValue(null);

    await expect(
      useCase.execute({
        token: 'abc',
        newPassword: 'Secret123!',
        confirmPassword: 'Secret123!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('updates password and consumes token', async () => {
    const useCase = makeUseCase();
    secretHasher.hash.mockReturnValue('hash');
    resetTokenStore.findByTokenHash.mockResolvedValue({
      id: 't1',
      userId: 'u1',
      tokenHash: 'hash',
      expiresAt: new Date(Date.now() + 10000),
      consumedAt: null,
    });
    passwordHasher.hash.mockResolvedValue('new-hash');

    const result = await useCase.execute({
      token: 'abc',
      newPassword: 'Secret123!',
      confirmPassword: 'Secret123!',
    });

    expect(userAuthWriter.updatePassword).toHaveBeenCalledWith('u1', 'new-hash');
    expect(resetTokenStore.consumeToken).toHaveBeenCalledWith('t1');
    expect(result.message).toBe('Password updated successfully');
  });
});
