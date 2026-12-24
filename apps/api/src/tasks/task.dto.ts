import { IsBoolean, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { IsDate } from '../common/is-date';
import { Optional } from '../common/optional';

export const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export class CreateTaskDto {
  @trim() @IsString() @MinLength(1) @MaxLength(300)
  title: string;

  @Optional() @IsString() @MaxLength(5000)
  note?: string;

  @IsDate()
  dueDate: string;
}

export class UpdateTaskDto {
  @Optional() @trim() @IsString() @MinLength(1) @MaxLength(300)
  title?: string;

  @Optional() @IsString() @MaxLength(5000)
  note?: string;

  @Optional() @IsDate()
  dueDate?: string;

  @Optional() @IsBoolean()
  done?: boolean;
}
