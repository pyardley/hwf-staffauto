import { Page } from '@playwright/test';
import { QuestionPage } from '@pages/public/QuestionPage';
import { alexTaylor, applicantAddress, applicantEmail } from '@support/testData';
import { publicUrl } from '@support/publicUrl';

export async function startWelshPublicApplication(page: Page) {
  await page.goto(publicUrl('/?locale=cy'));
  const reject = page.getByRole('button', { name: 'Gwrthod cwcis ychwanegol' });
  if (await reject.isVisible()) {
    await reject.click();
    const hide = page.getByRole('button', { name: 'Cuddiwch y neges hon' });
    if (await hide.isVisible()) {
      await hide.click();
    }
  }
  await page.getByRole('button', { name: 'Dechrau nawr' }).click();
  await page.getByRole('button', { name: 'Parhau' }).click();
}

export async function answerWelshPublicApplication(page: Page, questions: QuestionPage) {
  await page.getByRole('radio', { name: 'Nac ydw', exact: true }).check();
  await questions.continue();

  await page.getByRole('checkbox', { name: 'Nid oes gen i ffurflen' }).check();
  await questions.continue();

  await page.getByRole('radio', { name: 'Nac oes', exact: true }).check();
  await questions.continue();

  await page.getByRole('radio', { name: 'Oes', exact: true }).check();
  await page.getByRole('textbox').fill(alexTaylor.niNumber ?? '');
  await questions.continue();

  await page.getByRole('radio', { name: 'Sengl' }).check();
  await questions.continue();

  await page.getByRole('radio', { name: 'Llai na £4,250' }).check();
  await questions.continue();

  await page.getByRole('radio', { name: 'Nac ydw', exact: true }).check();
  await questions.continue();

  await page.locator('#dependent_children_number').selectOption('0');
  await questions.continue();

  await page.getByRole('checkbox', { name: 'Cyflog cyn didyniadau treth ac Yswiriant Gwladol' }).check();
  await questions.continue();

  await page.locator('#income_period_amount').fill('5000');
  await page.getByRole('radio', { name: 'Incwm am y mis calendr diwethaf' }).check();
  await questions.continue();

  await page.getByRole('radio', { name: 'Nac ydw', exact: true }).check();
  await questions.continue();

  await page.locator('#claim_default_number_false').check();
  await questions.continue();

  await page.getByLabel('Dydd').fill(alexTaylor.day);
  await page.getByLabel('Mis').fill(alexTaylor.month);
  await page.getByLabel('Flwyddyn').fill(alexTaylor.year);
  await questions.continue();

  await page.getByLabel('Enw cyntaf').fill(alexTaylor.firstName);
  await page.getByLabel('Enw olaf').fill(alexTaylor.lastName);
  await questions.continue();

  const street = page.getByLabel('Rhif tŷ a stryd');
  if (!(await street.isVisible())) {
    const manual = page.getByRole('button', { name: 'Rhoi cyfeiriad â llaw' }).or(
      page.getByRole('link', { name: 'Rhoi cyfeiriad â llaw' }),
    );
    if (await manual.isVisible()) {
      await manual.click();
    }
  }
  await street.fill(applicantAddress.street);
  await page.getByLabel('Tref').fill(applicantAddress.town);
  await page.getByLabel('Cod post').fill(applicantAddress.postcode);
  await questions.continue();

  await page.getByRole('textbox', { name: /Cyfeiriad e-bost/ }).fill(applicantEmail);
  await questions.continue();

  await page.locator('label[for="apply_type_applying_method_online"]').click();
  await questions.continue();
}
