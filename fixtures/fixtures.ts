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
import { FeeApprovalPage as OnlineFeeApprovalPage } from '@pages/staff/online/FeeApprovalPage';
import { BenefitEvidencePage as OnlineBenefitEvidencePage } from '@pages/staff/online/BenefitEvidencePage';
import { FeeStatusPage } from '@pages/staff/paper/FeeStatusPage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { PartnerDetailsPage } from '@pages/staff/paper/PartnerDetailsPage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { ChildrenPage } from '@pages/staff/paper/ChildrenPage';
import { IncomeKindPage } from '@pages/staff/paper/IncomeKindPage';
import { PartnerIncomeKindPage } from '@pages/staff/paper/PartnerIncomeKindPage';
import { BenefitEvidencePage } from '@pages/staff/paper/BenefitEvidencePage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
import { RepresentativePage } from '@pages/staff/paper/RepresentativePage';
import { FeeApprovalPage } from '@pages/staff/paper/FeeApprovalPage';
import { SummaryPage } from '@pages/staff/paper/SummaryPage';
import { ConfirmationPage } from '@pages/staff/paper/ConfirmationPage';
import { EvidenceCheckPage } from '@pages/staff/EvidenceCheckPage';
import { PartPaymentPage } from '@pages/staff/PartPaymentPage';
import { PartPaymentAccuracyPage } from '@pages/staff/PartPaymentAccuracyPage';
import { PartPaymentSummaryPage } from '@pages/staff/PartPaymentSummaryPage';
import { PartPaymentConfirmationPage } from '@pages/staff/PartPaymentConfirmationPage';
import { ProcessedApplicationsPage } from '@pages/staff/ProcessedApplicationsPage';
import { DeletedApplicationsPage } from '@pages/staff/DeletedApplicationsPage';
import { WaitingListPage } from '@pages/staff/WaitingListPage';
import { ReportsPage } from '@pages/staff/ReportsPage';
import { OfficesPage } from '@pages/staff/OfficesPage';
import { WarningPage } from '@pages/staff/WarningPage';
import { GuidePage } from '@pages/staff/GuidePage';
import { FeedbackPage } from '@pages/staff/FeedbackPage';
import { CookiesPage } from '@pages/public/CookiesPage';
import { StaticPage } from '@pages/public/StaticPage';
import { HelpRequestPage } from '@pages/public/HelpRequestPage';

const AD_DOMAIN_PATTERN = /\.(doubleclick|googlesyndication|adnxs)\.com/;
const staffAuthFile = 'playwright/.auth/staff.json';
const adminAuthFile = 'playwright/.auth/admin.json';

type Fixtures = {
  blockAdDomains: void;
  persistStaffSession: void;
  homePage: HomePage;
  signInPage: SignInPage;
  staffPage: StaffPage;
  changeStaffDetailsPage: ChangeStaffDetailsPage;
  feeStatusPage: FeeStatusPage;
  personalDetailsPage: PersonalDetailsPage;
  partnerDetailsPage: PartnerDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  childrenPage: ChildrenPage;
  incomeKindPage: IncomeKindPage;
  partnerIncomeKindPage: PartnerIncomeKindPage;
  benefitEvidencePage: BenefitEvidencePage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
  representativePage: RepresentativePage;
  feeApprovalPage: FeeApprovalPage;
  summaryPage: SummaryPage;
  confirmationPage: ConfirmationPage;
  evidenceCheckPage: EvidenceCheckPage;
  partPaymentPage: PartPaymentPage;
  partPaymentAccuracyPage: PartPaymentAccuracyPage;
  partPaymentSummaryPage: PartPaymentSummaryPage;
  partPaymentConfirmationPage: PartPaymentConfirmationPage;
  processedApplicationsPage: ProcessedApplicationsPage;
  deletedApplicationsPage: DeletedApplicationsPage;
  evidenceWaitingListPage: WaitingListPage;
  partPaymentWaitingListPage: WaitingListPage;
  reportsPage: ReportsPage;
  officesPage: OfficesPage;
  dwpWarningPage: WarningPage;
  hmrcWarningPage: WarningPage;
  guidePage: GuidePage;
  feedbackPage: FeedbackPage;
  publicPage: Page;
  cookiesPage: CookiesPage;
  publicStaticPage: (path: string) => StaticPage;
  helpRequestPage: HelpRequestPage;
  publicHomePage: PublicHomePage;
  checklistPage: ChecklistPage;
  questionPage: QuestionPage;
  publicSummaryPage: PublicSummaryPage;
  publicConfirmationPage: PublicConfirmationPage;
  onlineApplicationDetailsPage: OnlineApplicationDetailsPage;
  onlineFeeApprovalPage: OnlineFeeApprovalPage;
  onlineBenefitEvidencePage: OnlineBenefitEvidencePage;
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
      if (page.url().includes('/users/sign_in') || page.url() === 'about:blank') {
        return;
      }
      // Edit banner is admin-only. Saving that session to the staff file would
      // make the next test run as the admin.
      if ((await page.getByRole('link', { name: 'Edit banner' }).count()) > 0) {
        await page.context().storageState({ path: adminAuthFile });
        return;
      }
      if ((await page.getByRole('link', { name: 'Sign out' }).count()) > 0) {
        await page.context().storageState({ path: staffAuthFile });
      }
    },
    { auto: true },
  ],
  homePage: async ({ page }, use) => use(new HomePage(page)),
  signInPage: async ({ page }, use) => use(new SignInPage(page)),
  staffPage: async ({ page }, use) => use(new StaffPage(page)),
  changeStaffDetailsPage: async ({ page }, use) => use(new ChangeStaffDetailsPage(page)),
  feeStatusPage: async ({ page }, use) => use(new FeeStatusPage(page)),
  personalDetailsPage: async ({ page }, use) => use(new PersonalDetailsPage(page)),
  partnerDetailsPage: async ({ page }, use) => use(new PartnerDetailsPage(page)),
  applicationDetailsPage: async ({ page }, use) => use(new ApplicationDetailsPage(page)),
  savingsInvestmentsPage: async ({ page }, use) => use(new SavingsInvestmentsPage(page)),
  benefitsPage: async ({ page }, use) => use(new BenefitsPage(page)),
  childrenPage: async ({ page }, use) => use(new ChildrenPage(page)),
  incomeKindPage: async ({ page }, use) => use(new IncomeKindPage(page)),
  partnerIncomeKindPage: async ({ page }, use) => use(new PartnerIncomeKindPage(page)),
  benefitEvidencePage: async ({ page }, use) => use(new BenefitEvidencePage(page)),
  incomePage: async ({ page }, use) => use(new IncomePage(page)),
  declarationPage: async ({ page }, use) => use(new DeclarationPage(page)),
  representativePage: async ({ page }, use) => use(new RepresentativePage(page)),
  feeApprovalPage: async ({ page }, use) => use(new FeeApprovalPage(page)),
  summaryPage: async ({ page }, use) => use(new SummaryPage(page)),
  confirmationPage: async ({ page }, use) => use(new ConfirmationPage(page)),
  evidenceCheckPage: async ({ page }, use) => use(new EvidenceCheckPage(page)),
  partPaymentPage: async ({ page }, use) => use(new PartPaymentPage(page)),
  partPaymentAccuracyPage: async ({ page }, use) => use(new PartPaymentAccuracyPage(page)),
  partPaymentSummaryPage: async ({ page }, use) => use(new PartPaymentSummaryPage(page)),
  partPaymentConfirmationPage: async ({ page }, use) => use(new PartPaymentConfirmationPage(page)),
  processedApplicationsPage: async ({ page }, use) => use(new ProcessedApplicationsPage(page)),
  deletedApplicationsPage: async ({ page }, use) => use(new DeletedApplicationsPage(page)),
  evidenceWaitingListPage: async ({ page }, use) => use(new WaitingListPage(page, '/evidence_checks')),
  partPaymentWaitingListPage: async ({ page }, use) => use(new WaitingListPage(page, '/part_payments')),
  reportsPage: async ({ page }, use) => use(new ReportsPage(page)),
  officesPage: async ({ page }, use) => use(new OfficesPage(page)),
  dwpWarningPage: async ({ page }, use) => use(new WarningPage(page, '/dwp_warnings/edit')),
  hmrcWarningPage: async ({ page }, use) => use(new WarningPage(page, '/hmrc_warnings/edit')),
  guidePage: async ({ page }, use) => use(new GuidePage(page)),
  feedbackPage: async ({ page }, use) => use(new FeedbackPage(page)),
  publicPage: async ({ context }, use) => {
    const tab = await context.newPage();
    // A public question is a separate document from the staff app. Cap each
    // action so a page that never finishes loading fails with a screenshot
    // instead of holding the worker for the whole test timeout.
    tab.setDefaultTimeout(30_000);
    tab.setDefaultNavigationTimeout(30_000);
    // Cookie preference is stored on 127.0.0.1 and is saved with the staff
    // session. Clear it so each public test starts with the banner visible.
    await context.clearCookies({ name: 'cookie_setting' });
    await use(tab);
    await tab.close();
  },
  publicHomePage: async ({ publicPage }, use) => use(new PublicHomePage(publicPage)),
  checklistPage: async ({ publicPage }, use) => use(new ChecklistPage(publicPage)),
  questionPage: async ({ publicPage }, use) => use(new QuestionPage(publicPage)),
  publicSummaryPage: async ({ publicPage }, use) => use(new PublicSummaryPage(publicPage)),
  publicConfirmationPage: async ({ publicPage }, use) => use(new PublicConfirmationPage(publicPage)),
  cookiesPage: async ({ publicPage }, use) => use(new CookiesPage(publicPage)),
  publicStaticPage: async ({ publicPage }, use) => use((path: string) => new StaticPage(publicPage, path)),
  helpRequestPage: async ({ publicPage }, use) => use(new HelpRequestPage(publicPage)),
  onlineApplicationDetailsPage: async ({ page }, use) => use(new OnlineApplicationDetailsPage(page)),
  onlineFeeApprovalPage: async ({ page }, use) => use(new OnlineFeeApprovalPage(page)),
  onlineBenefitEvidencePage: async ({ page }, use) => use(new OnlineBenefitEvidencePage(page)),
  onlineCheckDetailsPage: async ({ page }, use) => use(new CheckDetailsPage(page)),
  onlineConfirmationPage: async ({ page }, use) => use(new OnlineConfirmationPage(page)),
});

export { expect };
