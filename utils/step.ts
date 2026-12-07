/**
 * WHY a @step decorator: every page-object action shows up as a named step in
 * the HTML report, the trace and Allure ("InventoryPage.addToCart('Sauce Labs
 * Backpack')"), without wrapping each method by hand.
 *
 * Only text and number arguments are printed. Objects (credentials, customers)
 * are shown as "…", so a password can never end up in a report.
 */
import { test } from '@playwright/test';

function describeArgs(args: readonly unknown[]): string {
  return args
    .map((arg) =>
      typeof arg === 'string' ? `'${arg}'` : typeof arg === 'number' ? String(arg) : '…',
    )
    .join(', ');
}

export function step<This extends object, Args extends unknown[], Result>(
  method: (this: This, ...args: Args) => Promise<Result>,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Result>>,
) {
  return function (this: This, ...args: Args): Promise<Result> {
    const title = `${this.constructor.name}.${String(context.name)}(${describeArgs(args)})`;
    // box: a failure points at the line in the spec that called the action.
    return test.step(title, () => method.apply(this, args), { box: true });
  };
}
