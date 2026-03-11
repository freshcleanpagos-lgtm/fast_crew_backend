import { ListMyReferralsUseCase } from './list-my-referrals.use-case';
import type { ReferralReaderPort } from '../ports/referral-reader.port';

describe('ListMyReferralsUseCase', () => {
  const referralReader: jest.Mocked<ReferralReaderPort> = {
    listByOwner: jest.fn(),
  };

  const makeUseCase = () => new ListMyReferralsUseCase(referralReader as ReferralReaderPort);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('applies default pagination values', async () => {
    const useCase = makeUseCase();
    referralReader.listByOwner.mockResolvedValue({
      items: [],
      total: 0,
      totalCleanCoinsEarned: 0,
    });

    await useCase.execute({ ownerUserId: 'u1' });

    expect(referralReader.listByOwner).toHaveBeenCalledWith({
      ownerUserId: 'u1',
      limit: 20,
      offset: 0,
    });
  });
});
