/**
 * WHY: the product catalogue lives in test-data/products.csv, the format a
 * tester can maintain in Excel. Specs look products up by a short key
 * (`product('backpack')`), so a renamed product is a one-cell fix.
 */
import { z } from 'zod';
import { env } from '../config/env';
import { loadCsv } from './loaders/data-file.loader';

const productSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  price: z.coerce.number().positive(), // CSV values are text; coerce turns "29.99" into 29.99
});

export type Product = z.infer<typeof productSchema>;

/** All products for the current ENV. */
export const productCatalog: readonly Product[] = loadCsv('products.csv', productSchema);

export function product(key: string): Product {
  const found = productCatalog.find((row) => row.key === key);
  if (!found) throw new Error(`No product "${key}" in products.csv for ENV=${env.ENV}`);
  return found;
}

/** How the shop shows a price, e.g. 29.99 -> "$29.99". */
export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}
