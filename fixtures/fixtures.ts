import { test as base, expect, Page } from '@playwright/test';
import { HomePage } from '@pages/staff/HomePage';
import { SignInPage } from '@pages/staff/SignInPage';
import { StaffPage } from '@pages/staff/StaffPage';
import { ChangeStaffDetailsPage } from '@pages/staff/ChangeStaffDetailsPage';
import { HomePage as PublicHomePage } from '@pages/public/HomePage';
import { ChecklistPage } from '@pages/public/ChecklistPage';
import { QuestionPage } from '@pages/public/QuestionPage';
import { SummaryPage as PublicSummaryPage } from '@pages/public/SummaryPage';
import { ConfirmationPage as PublicConfirmationPage } from '@pages/public/ConfirmationPage';
import { ApplicationDetailsPage as OnlineApplicationDetailsPage } from '@pages/staff/online/ApplicationDetailsPage';
import { CheckDetailsPage } from '@pages/staff/online/CheckDetailsPage';
import { ConfirmationPage as OnlineConfirmationPage } from '@pages/staff/online/ConfirmationPage';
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
  staffPage: StaffPage;
  changeStaffDetailsPage: ChangeStaffDetailsPage;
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
  publicPage: Page;
  publicHomePage: PublicHomePage;
  checklistPage: ChecklistPage;
  questionPage: QuestionPage;
  publicSummaryPage: PublicSummaryPage;
  publicConfirmationPage: PublicConfirmationPage;
  onlineApplicationDetailsPage: OnlineApplicationDetailsPage;
  onlineCheckDetailsPage: CheckDetailsPage;
  onlineConfirmationPage: OnlineConfirmationPage;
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
  staffPage: async ({ page }, use) => use(new StaffPage(page)),
  changeStaffDetailsPage: async ({ page }, use) => use(new ChangeStaffDetailsPage(page)),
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
  publicPage: async ({ context }, use) => {
    const tab = await context.newPage();
    // A public question is a separate document from the staff app. Cap each
    // action so a page that never finishes loading fails with a screenshot
    // instead of holding the worker for the whole test timeout.
    tab.setDefaultTimeout(30_000);
    tab.setDefaultNavigationTimeout(30_000);
    await use(tab);
    await tab.close();
  },
  publicHomePage: async ({ publicPage }, use) => use(new PublicHomePage(publicPage)),
  checklistPage: async ({ publicPage }, use) => use(new ChecklistPage(publicPage)),
  questionPage: async ({ publicPage }, use) => use(new QuestionPage(publicPage)),
  publicSummaryPage: async ({ publicPage }, use) => use(new PublicSummaryPage(publicPage)),
  publicConfirmationPage: async ({ publicPage }, use) => use(new PublicConfirmationPage(publicPage)),
  onlineApplicationDetailsPage: async ({ page }, use) => use(new OnlineApplicationDetailsPage(page)),
  onlineCheckDetailsPage: async ({ page }, use) => use(new CheckDetailsPage(page)),
  onlineConfirmationPage: async ({ page }, use) => use(new OnlineConfirmationPage(page)),
});

export { expect };
