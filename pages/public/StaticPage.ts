import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class StaticPage extends PublicPage {
  readonly path: string;

  constructor(page: Page, path: string) {
    super(page);
    this.path = path;
  }
}
