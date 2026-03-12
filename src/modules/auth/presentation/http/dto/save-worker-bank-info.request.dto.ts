import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class SaveWorkerBankInfoRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  accountHolderName!: string;

  @IsString()
  @MinLength(4)
  @MaxLength(40)
  accountHolderDocumentNumber!: string;

  @IsString()
  @Matches(/^[0-9]{6,20}$/)
  accountNumber!: string;

  @IsString()
  @Matches(/^[0-9]{6,20}$/)
  routingNumber!: string;
}
