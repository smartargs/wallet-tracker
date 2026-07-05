import { expect, test } from '@playwright/test';

test('home page renders the address search', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /follow the money/i })).toBeVisible();
  await expect(page.getByPlaceholder(/Neo N3 address/i)).toBeVisible();
});

test('rejects an invalid address', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder(/Neo N3 address/i).fill('not-an-address');
  await page.getByRole('button', { name: 'Inspect' }).click();
  await expect(page.getByText(/does not look like a Neo N3 address/i)).toBeVisible();
});

test('navigates to the inspector for a valid address', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder(/Neo N3 address/i).fill('NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ');
  await page.getByRole('button', { name: 'Inspect' }).click();
  await expect(page).toHaveURL(/\/address\/NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ/);
});

test('top-bar search jumps to an address from any page', async ({ page }) => {
  await page.goto('/trace');
  await page.getByLabel('Jump to address').fill('NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos');
  await page.getByLabel('Jump to address').press('Enter');
  await expect(page).toHaveURL(/\/address\/NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos/);
});

test('trace page renders the settings bar for an address', async ({ page }) => {
  await page.goto('/trace/NPmdLGJN47EddqYcxixdGMhtkr7Z5w4Aos');
  await expect(page.getByRole('button', { name: /auto-trace/i })).toBeVisible();
  await expect(page.getByLabel('Token')).toBeVisible();
});

test('signed-out pages show sign-in prompts, not crashes', async ({ page }) => {
  for (const path of ['/watchlists', '/activity', '/investigations']) {
    await page.goto(path);
    await expect(page.getByText(/sign in/i).first()).toBeVisible();
  }
});
