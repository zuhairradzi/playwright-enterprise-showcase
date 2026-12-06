/**
 * WHY a factory: every test gets a valid checkout customer by default and
 * overrides only the field it is about, e.g. customerFactory.build({ postalCode: '' }).
 * The intent of the test stays visible; the noise stays here.
 */
import { randomUUID } from 'node:crypto';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customerFactory = {
  build(overrides: Partial<Customer> = {}): Customer {
    return {
      firstName: 'Student',
      // A unique suffix keeps parallel tests from looking like the same person.
      lastName: `Tester-${randomUUID().slice(0, 8)}`,
      postalCode: '50450',
      ...overrides,
    };
  },
};
