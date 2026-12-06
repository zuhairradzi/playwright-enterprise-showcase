/**
 * WHY a builder: every test gets a valid customer by default and overrides
 * only the field it is about, e.g. buildCustomer({ postalCode: '' }).
 * The intent of the test stays visible; the noise stays here.
 */
import { randomUUID } from 'node:crypto';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  // A unique suffix keeps parallel tests from looking like the same person.
  const id = randomUUID().slice(0, 8);
  return {
    firstName: 'Student',
    lastName: `Tester-${id}`,
    postalCode: '50450',
    ...overrides,
  };
}
