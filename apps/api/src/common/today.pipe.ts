import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isISO8601 } from 'class-validator';
import { DATE_PATTERN, localToday } from './dates';

/** Optional ?today=YYYY-MM-DD; defaults to this PC's local date. */
@Injectable()
export class TodayPipe implements PipeTransform<string | undefined, string> {
  transform(value: string | undefined): string {
    if (value === undefined) return localToday();
    if (!DATE_PATTERN.test(value) || !isISO8601(value, { strict: true })) {
      throw new BadRequestException('today must be a date (YYYY-MM-DD)');
    }
    return value;
  }
}
