import { test as base, expect } from '@playwright/test';

type ObservedErrors = {
  messages: string[];
  allow: (message: string) => void;
};

export const test = base.extend<{ errors: ObservedErrors }>({
  errors: [async ({ page }, use) => {
    const messages: string[] = [];
    const allowed = new Set<string>();
    page.on('pageerror', error => messages.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') messages.push(message.text());
    });

    await use({ messages, allow: message => allowed.add(message) });

    const unexpected = messages.filter(message =>
      ![...allowed].some(expected => message.includes(expected)),
    );
    expect(unexpected, 'Unexpected browser errors').toEqual([]);
  }, { auto: true }],
});

export { expect };
