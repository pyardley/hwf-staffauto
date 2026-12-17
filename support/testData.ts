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
