import { HomePage } from '@pages/staff/HomePage';
import { ApplicationDetailsPage } from '@pages/staff/online/ApplicationDetailsPage';
import { CheckDetailsPage } from '@pages/staff/online/CheckDetailsPage';
import { dateParts } from '@support/testData';

export async function completeOnlineApplication(
  homePage: HomePage,
  applicationDetailsPage: ApplicationDetailsPage,
  checkDetailsPage: CheckDetailsPage,
  reference: string,
  refund = false,
  fee = '100.00',
) {
  const today = dateParts(new Date());
  await homePage.goto();
  await homePage.lookUpOnlineApplication(reference);
  await applicationDetailsPage.fillCourtDetails(fee, today, 'C100');
  if (refund) {
    await applicationDetailsPage.fillRefund('CASE123', today);
  }
  await applicationDetailsPage.next();
  await checkDetailsPage.completeProcessing();
}
