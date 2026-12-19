import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class PartnerDetailsPage extends FormPage {
  readonly path = /\/applications\/\d+\/partner_informations$/;

  constructor(page: Page) {
    super(page);
  }
}
