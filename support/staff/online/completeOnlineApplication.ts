import { HomePage } from '@pages/staff/HomePage';
import { ApplicationDetailsPage } from '@pages/staff/online/ApplicationDetailsPage';
import { BenefitEvidencePage } from '@pages/staff/online/BenefitEvidencePage';
import { CheckDetailsPage } from '@pages/staff/online/CheckDetailsPage';
import { FeeApprovalPage } from '@pages/staff/online/FeeApprovalPage';
import { dateParts, feeManager, monthsAgo } from '@support/testData';

export type OnlineCompletionChoices = {
  refund?: boolean;
  fee?: string;
  feePaidMonthsAgo?: number;
  discretion?: 'Yes' | 'No' | '';
  emergency?: boolean;
  benefitEvidence?: 'Yes' | 'No' | '';
};

export async function completeOnlineApplication(
  homePage: HomePage,
  applicationDetailsPage: ApplicationDetailsPage,
  checkDetailsPage: CheckDetailsPage,
  reference: string,
  refund = false,
  fee = '100.00',
  extras: OnlineCompletionChoices & {
    feeApprovalPage?: FeeApprovalPage;
    benefitEvidencePage?: BenefitEvidencePage;
  } = {},
) {
  const today = dateParts(new Date());
  const feePaid = extras.feePaidMonthsAgo ? dateParts(monthsAgo(extras.feePaidMonthsAgo)) : today;
  await homePage.goto();
  await homePage.lookUpOnlineApplication(reference);
  await applicationDetailsPage.fillCourtDetails(extras.fee ?? fee, today, 'C100');
  if (extras.refund ?? refund) {
    await applicationDetailsPage.fillRefund('CASE123', feePaid);
  }
  if (extras.emergency) {
    await applicationDetailsPage.markEmergency('The hearing is listed within the next few days');
  }
  if (await applicationDetailsPage.discretionVisible()) {
    if (extras.discretion === 'Yes') {
      await applicationDetailsPage.chooseDiscretionYes(feeManager.fullName, 'The delay was outside the applicant\'s control');
    } else {
      await applicationDetailsPage.chooseDiscretionNo();
    }
  }
  await applicationDetailsPage.next();
  if (applicationDetailsPage.page.url().includes('/approve')) {
    if (!extras.feeApprovalPage) {
      throw new Error('Fee approval page is required when the fee is over £10,000');
    }
    await extras.feeApprovalPage.fillManager(feeManager.firstName, feeManager.lastName);
    await extras.feeApprovalPage.next();
  }
  // Benefits evidence is asked before Check details. Complete processing is
  // only on the check-details page.
  if (applicationDetailsPage.page.url().includes('/benefits')) {
    if (!extras.benefitEvidencePage) {
      throw new Error('Benefit evidence page is required when the benefits check needs paper evidence');
    }
    if (extras.benefitEvidence === 'No') {
      await extras.benefitEvidencePage.chooseNo();
    } else {
      await extras.benefitEvidencePage.chooseYes();
    }
    await extras.benefitEvidencePage.next();
    if (new URL(applicationDetailsPage.page.url()).pathname === '/') {
      throw new Error('Paper evidence No cannot be processed while the benefits check requires evidence');
    }
  }
  await checkDetailsPage.completeProcessing();
}
