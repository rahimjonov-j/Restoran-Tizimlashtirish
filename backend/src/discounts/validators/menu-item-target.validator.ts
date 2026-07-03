import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { DiscountTarget } from '@prisma/client';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Enforces the menuItemId <-> target coupling on Discount DTOs:
 * - target === ITEM  => menuItemId must be a non-empty string (required)
 * - target === ORDER => menuItemId must be omitted/null
 */
export function MenuItemMatchesTarget(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'menuItemMatchesTarget',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          const target = (args.object as { target?: DiscountTarget }).target;
          if (target === DiscountTarget.ITEM) {
            return typeof value === 'string' && UUID_RE.test(value);
          }
          if (target === DiscountTarget.ORDER) {
            return value === undefined || value === null;
          }
          // target itself is invalid - let @IsEnum on `target` report that error.
          return true;
        },
        defaultMessage(): string {
          return 'menuItemId is required when target is ITEM, and must be omitted when target is ORDER';
        },
      },
    });
  };
}
