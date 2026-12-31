import { Page } from '@playwright/test';

// GOV.UK summary lists use div rows, so they are not exposed as table rows.
export function summaryListValue(page: Page, label: string) {
  return page
    .locator('.govuk-summary-list__row')
    .filter({ has: page.getByText(label, { exact: true }) })
    .locator('.govuk-summary-list__value');
}

export function changeLinkName(field: string) {
  const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`Change\\s*${escaped}`, 'i');
}
