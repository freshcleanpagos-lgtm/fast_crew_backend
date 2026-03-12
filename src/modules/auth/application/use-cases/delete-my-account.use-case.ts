import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AUTH_USER_AUTH_READER, AUTH_USER_AUTH_WRITER } from '../../auth.tokens';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';

export interface DeleteMyAccountResult {
  deleted: true;
  message: string;
}

@Injectable()
export class DeleteMyAccountUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_USER_AUTH_WRITER)
    private readonly userAuthWriter: UserAuthWriterPort,
  ) {}

  async execute(userId: string): Promise<DeleteMyAccountResult> {
    const user = await this.userAuthReader.findById(userId);
    if (!user) {
      throw new NotFoundException('User account not found');
    }

    await this.userAuthWriter.deleteById(userId);

    return {
      deleted: true,
      message: 'Account deleted successfully',
    };
  }
}
