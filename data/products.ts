/**
 * WHY: product names appear in many tests. One named constant means a
 * rename in the shop is a one-line fix, and typos become compile errors.
 */
export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
} as const;

export type ProductName = (typeof products)[keyof typeof products];
