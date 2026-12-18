import { test as base, expect } from '@playwright/test';
import { HomePage } from '@pages/staff/HomePage';
import { SignInPage } from '@pages/staff/SignInPage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
import { RepresentativePage } from '@pages/staff/paper/RepresentativePage';
import { FeeApprovalPage } from '@pages/staff/paper/FeeApprovalPage';
import { SummaryPage } from '@pages/staff/paper/SummaryPage';
import { ConfirmationPage } from '@pages/staff/paper/ConfirmationPage';

const AD_DOMAIN_PATTERN = /\.(doubleclick|googlesyndication|adnxs)\.com/;
const staffAuthFile = 'playwright/.auth/staff.json';

type Fixtures = {
  blockAdDomains: void;
  persistStaffSession: void;
  homePage: HomePage;
  signInPage: SignInPage;
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
  representativePage: RepresentativePage;
  feeApprovalPage: FeeApprovalPage;
  summaryPage: SummaryPage;
  confirmationPage: ConfirmationPage;
};

export const test = base.extend<Fixtures>({
  blockAdDomains: [
    async ({ page }, use) => {
      if (process.env.TEST_SUITE !== 'e2e') {
        await page.route(AD_DOMAIN_PATTERN, (route) => route.abort());
      }
      await use();
    },
    { auto: true },
  ],
  // Responses refresh the Devise session cookie. Saving it lets the next test
  // start from that later timestamp instead of the original setup cookie.
  persistStaffSession: [
    async ({ page }, use) => {
      await use();
      if (!page.url().includes('/users/sign_in')) {
        await page.context().storageState({ path: staffAuthFile });
      }
    },
    { auto: true },
  ],
  homePage: async ({ page }, use) => use(new HomePage(page)),
  signInPage: async ({ page }, use) => use(new SignInPage(page)),
  personalDetailsPage: async ({ page }, use) => use(new PersonalDetailsPage(page)),
  applicationDetailsPage: async ({ page }, use) => use(new ApplicationDetailsPage(page)),
  savingsInvestmentsPage: async ({ page }, use) => use(new SavingsInvestmentsPage(page)),
  benefitsPage: async ({ page }, use) => use(new BenefitsPage(page)),
  incomePage: async ({ page }, use) => use(new IncomePage(page)),
  declarationPage: async ({ page }, use) => use(new DeclarationPage(page)),
  representativePage: async ({ page }, use) => use(new RepresentativePage(page)),
  feeApprovalPage: async ({ page }, use) => use(new FeeApprovalPage(page)),
  summaryPage: async ({ page }, use) => use(new SummaryPage(page)),
  confirmationPage: async ({ page }, use) => use(new ConfirmationPage(page)),
});

export { expect };
