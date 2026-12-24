import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches } from 'class-validator';
import { DATE_PATTERN } from './dates';

export const IsDate = () =>
  applyDecorators(Matches(DATE_PATTERN, { message: '$property must be YYYY-MM-DD' }), IsISO8601({ strict: true }));
