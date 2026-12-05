
import { IsString, IsNotEmpty } from "class-validator";

export class CreateBorrowRequestDto {
  @IsString()
  @IsNotEmpty()
  bookId!: string;
}
