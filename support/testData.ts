export type DateParts = {
  day: string;
  month: string;
  year: string;
};

export type PersonalDetailsInput = {
  title?: string;
  firstName: string;
  lastName: string;
  day: string;
  month: string;
  year: string;
  niNumber?: string;
  hoNumber?: string;
  married: boolean;
};

export function staffCredentials() {
  const email = process.env.STAFF_EMAIL;
  const password = process.env.STAFF_PASSWORD;
  if (!email || !password) {
    throw new Error('Set STAFF_EMAIL and STAFF_PASSWORD in .env');
  }
  return { email, password };
}

export function adminCredentials() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  }
  return { email, password };
}

export function dateParts(date: Date): DateParts {
  return {
    day: String(date.getDate()),
    month: String(date.getMonth() + 1),
    year: String(date.getFullYear()),
  };
}

export function monthsAgo(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date;
}

// Born well before the 66-year threshold, so savings offers "£16,000 or more".
export const patOlder: PersonalDetailsInput = {
  title: 'Ms',
  firstName: 'Pat',
  lastName: 'Older',
  day: '1',
  month: '1',
  year: '1950',
  niNumber: 'AB123456C',
  hoNumber: '',
  married: false,
};

export const alexTaylor: PersonalDetailsInput = {
  title: 'Ms',
  firstName: 'Alex',
  lastName: 'Taylor',
  day: '31',
  month: '3',
  year: '1980',
  niNumber: 'AB123456C',
  hoNumber: '',
  married: false,
};

export const standardFee = '100.00';
