import { ValidateIf } from 'class-validator';

/** Like IsOptional, but an explicit null is still rejected. */
export const Optional = () => ValidateIf((_, value) => value !== undefined);
