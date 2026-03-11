import { UnauthorizedException } from '@nestjs/common';
import { PasswordHasherPort } from '../ports/password-hasher.port';
import { TokenIssuerPort } from '../ports/token-issuer.port';
import { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import { LoginUseCase } from './login.use-case';

describe('LoginUseCase', () => {
  const userAuthReader: jest.Mocked<UserAuthReaderPort> = {
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findByIdentifier: jest.fn(),
    findByReferralCode: jest.fn(),
  };

  const passwordHasher: jest.Mocked<PasswordHasherPort> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const tokenIssuer: jest.Mocked<TokenIssuerPort> = {
    issueAccessToken: jest.fn(),
  };

  const makeUseCase = () =>
    new LoginUseCase(
      userAuthReader as UserAuthReaderPort,
      passwordHasher as PasswordHasherPort,
      tokenIssuer as TokenIssuerPort,
    );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns access token for valid credentials', async () => {
    const useCase = makeUseCase();

    userAuthReader.findByIdentifier.mockResolvedValue({
      id: 'u1',
      email: 'demo@fastcrew.com',
      username: 'demo',
      referralCode: 'FCABC123',
      passwordHash: 'hash',
      role: 'CUSTOMER',
      isAccountVerified: true,
    });
    passwordHasher.compare.mockResolvedValue(true);
    tokenIssuer.issueAccessToken.mockResolvedValue({
      token: 'token-123',
      expiresInSeconds: 86400,
    });

    const result = await useCase.execute({
      identifier: 'demo',
      password: 'secret123',
    });

    expect(result.accessToken).toBe('token-123');
    expect(result.tokenType).toBe('Bearer');
    expect(result.user.username).toBe('demo');
    expect(result.user.referralCode).toBe('FCABC123');
  });

  it('throws UnauthorizedException when user does not exist', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier.mockResolvedValue(null);

    await expect(
      useCase.execute({
        identifier: 'not-found',
        password: 'secret123',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('throws UnauthorizedException when password is invalid', async () => {
    const useCase = makeUseCase();
    userAuthReader.findByIdentifier.mockResolvedValue({
      id: 'u1',
      email: 'demo@fastcrew.com',
      username: 'demo',
      referralCode: 'FCABC123',
      passwordHash: 'hash',
      role: 'CUSTOMER',
      isAccountVerified: true,
    });
    passwordHasher.compare.mockResolvedValue(false);

    await expect(
      useCase.execute({
        identifier: 'demo',
        password: 'bad-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
