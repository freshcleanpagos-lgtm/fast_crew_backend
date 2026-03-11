import { BadRequestException, ConflictException } from '@nestjs/common';
import { PasswordHasherPort } from '../ports/password-hasher.port';
import { TokenIssuerPort } from '../ports/token-issuer.port';
import { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import { RegisterUseCase } from './register.use-case';

describe('RegisterUseCase', () => {
  const userAuthReader: jest.Mocked<UserAuthReaderPort> = {
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findByIdentifier: jest.fn(),
    findByReferralCode: jest.fn(),
  };

  const userAuthWriter: jest.Mocked<UserAuthWriterPort> = {
    createUser: jest.fn(),
    updatePassword: jest.fn(),
    markAccountVerified: jest.fn(),
  };

  const passwordHasher: jest.Mocked<PasswordHasherPort> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const tokenIssuer: jest.Mocked<TokenIssuerPort> = {
    issueAccessToken: jest.fn(),
  };

  const secretHasher = {
    hash: jest.fn(),
    matches: jest.fn(),
  };

  const workerSignupOtpStore = {
    createChallenge: jest.fn(),
    findById: jest.fn(),
    incrementAttempts: jest.fn(),
    markConsumed: jest.fn(),
  };

  const makeUseCase = () =>
    new RegisterUseCase(
      userAuthReader as UserAuthReaderPort,
      userAuthWriter as UserAuthWriterPort,
      passwordHasher as PasswordHasherPort,
      secretHasher,
      workerSignupOtpStore,
      tokenIssuer as TokenIssuerPort,
    );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('creates user and returns authenticated session', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier.mockResolvedValue(null);
    userAuthReader.findByReferralCode.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue('hashed-password');
    userAuthWriter.createUser.mockResolvedValue({
      id: 'u1',
      email: 'new@fastcrew.com',
      username: 'newuser',
      referralCode: 'FCABC123',
      passwordHash: 'hashed-password',
      role: 'CUSTOMER',
      isAccountVerified: true,
    });
    tokenIssuer.issueAccessToken.mockResolvedValue({
      token: 'token-123',
      expiresInSeconds: 86400,
    });

    const result = await useCase.execute({
      email: 'new@fastcrew.com',
      username: 'newuser',
      password: 'secret123',
      confirmPassword: 'secret123',
      role: 'CUSTOMER',
    });

    if (!('accessToken' in result)) {
      throw new Error('Expected authenticated session response');
    }
    expect(result.accessToken).toBe('token-123');
    expect(result.user.email).toBe('new@fastcrew.com');
    expect(result.user.referralCode).toBe('FCABC123');
    expect(passwordHasher.hash).toHaveBeenCalledWith('secret123');
  });

  it('throws BadRequestException when password confirmation fails', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({
        email: 'new@fastcrew.com',
        username: 'newuser',
        password: 'secret123',
        confirmPassword: 'secret124',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws ConflictException when email is already in use', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier.mockResolvedValueOnce({
      id: 'u1',
      email: 'new@fastcrew.com',
      username: 'existing',
      referralCode: 'FCABC123',
      passwordHash: 'hash',
      role: 'CUSTOMER',
      isAccountVerified: true,
    });

    await expect(
      useCase.execute({
        email: 'new@fastcrew.com',
        username: 'newuser',
        password: 'secret123',
        confirmPassword: 'secret123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws ConflictException when username is already in use', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'u1',
        email: 'old@fastcrew.com',
        username: 'newuser',
        referralCode: 'FCABC123',
        passwordHash: 'hash',
        role: 'CUSTOMER',
        isAccountVerified: true,
      });

    await expect(
      useCase.execute({
        email: 'new@fastcrew.com',
        username: 'newuser',
        password: 'secret123',
        confirmPassword: 'secret123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws BadRequestException when referral code is invalid', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier.mockResolvedValue(null);
    userAuthReader.findByReferralCode.mockResolvedValueOnce(null);

    await expect(
      useCase.execute({
        email: 'new@fastcrew.com',
        username: 'newuser',
        password: 'secret123',
        confirmPassword: 'secret123',
        referralCode: 'INVALID01',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
