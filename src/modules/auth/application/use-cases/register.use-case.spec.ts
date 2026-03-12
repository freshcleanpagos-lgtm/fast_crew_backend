import { BadRequestException, ConflictException } from '@nestjs/common';
import { EmailSenderPort } from '../ports/email-sender.port';
import { PasswordHasherPort } from '../ports/password-hasher.port';
import { SecretHasherPort } from '../ports/secret-hasher.port';
import { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';
import { WorkerSignupOtpStorePort } from '../ports/worker-signup-otp-store.port';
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
    deleteById: jest.fn(),
    updateProfile: jest.fn(),
  };

  const passwordHasher: jest.Mocked<PasswordHasherPort> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const secretHasher: jest.Mocked<SecretHasherPort> = {
    hash: jest.fn(),
    matches: jest.fn(),
  };

  const emailSender: jest.Mocked<EmailSenderPort> = {
    send: jest.fn(),
  };

  const workerSignupOtpStore: jest.Mocked<WorkerSignupOtpStorePort> = {
    createChallenge: jest.fn(),
    findLatestActiveByUserAndPurpose: jest.fn(),
    invalidateActiveByUserAndPurpose: jest.fn(),
    incrementAttempts: jest.fn(),
    markConsumed: jest.fn(),
  };

  const documentStorage: jest.Mocked<WorkerDocumentStoragePort> = {
    createUploadTarget: jest.fn(),
    createDownloadTarget: jest.fn(),
    getBucketName: jest.fn(),
  };

  const makeUseCase = () =>
    new RegisterUseCase(
      userAuthReader as UserAuthReaderPort,
      userAuthWriter as UserAuthWriterPort,
      passwordHasher as PasswordHasherPort,
      emailSender as EmailSenderPort,
      secretHasher as SecretHasherPort,
      documentStorage as WorkerDocumentStoragePort,
      workerSignupOtpStore as WorkerSignupOtpStorePort,
    );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('creates customer user and returns OTP verification response', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier.mockResolvedValue(null);
    userAuthReader.findByReferralCode.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue('hashed-password');
    secretHasher.hash.mockReturnValue('otp-hash');
    userAuthWriter.createUser.mockResolvedValue({
      id: 'u1',
      email: 'new@fastcrew.com',
      username: 'newuser',
      referralCode: 'FCABC123',
      passwordHash: 'hashed-password',
      role: 'CUSTOMER',
      isAccountVerified: false,
    });
    workerSignupOtpStore.createChallenge.mockResolvedValue({
      id: 'otp1',
      userId: 'u1',
      purpose: 'CUSTOMER_SIGNUP',
      codeHash: 'otp-hash',
      attempts: 0,
      expiresAt: new Date(Date.now() + 600_000),
      consumedAt: null,
    });

    const result = await useCase.execute({
      email: 'new@fastcrew.com',
      username: 'newuser',
      password: 'secret123',
      confirmPassword: 'secret123',
      role: 'CUSTOMER',
    });

    if (!('verificationRequired' in result)) {
      throw new Error('Expected verification pending response');
    }
    expect(result.verificationRequired).toBe(true);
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
