/*
https://docs.nestjs.com/openapi/decorators#decorators
*/

import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isPositiveBigInt', async: false })
export class IsPositiveBigIntConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'bigint' && value > 0n;
  }

  defaultMessage(): string {
    return '$property must be a positive bigint';
  }
}

export function IsPositiveBigInt(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPositiveBigIntConstraint,
    });
  };
}
