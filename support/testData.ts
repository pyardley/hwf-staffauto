import { faker } from '@faker-js/faker/locale/en_GB';

// One seed so a run uses the same people. Income, fees, and savings stay fixed
// because those decide the letter, not the person's name.
faker.seed(20261219);

export type DateParts = {
  day: string;
  month: string;
  year: string;
};

export type UkAddress = {
  street: string;
  town: string;
  postcode: string;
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

const GOV_UK_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function govUkLong(parts: DateParts) {
  return `${Number(parts.day)} ${GOV_UK_MONTHS[Number(parts.month) - 1]} ${parts.year}`;
}

export function slashDate(parts: DateParts) {
  return `${parts.day.padStart(2, '0')}/${parts.month.padStart(2, '0')}/${parts.year}`;
}

export function spacedNi(niNumber: string) {
  return niNumber.replace(/(.{2})/g, '$1 ').trim();
}

export function monthsAgo(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date;
}

const NI_FIRST = 'ABCEGHJKLMNOPRSTWXYZ';
const NI_SECOND = 'ABCEGHJKLMNPRSTWXYZ';
const NI_PREFIXES = new Set(['BG', 'GB', 'NK', 'KN', 'TN', 'NT', 'ZZ']);
// The staff DWP mock treats these as checker outcomes. A random match would
// change a benefits journey, so they are left out.
const MOCK_NI_NUMBERS = new Set([
  'SN789654A',
  'JR054008D',
  'SN789654B',
  'AB123456C',
  'SN789654C',
  'SN779654C',
  'SN753159C',
  'SN111111C',
  'SN222222C',
  'SN333333C',
]);
const TITLES = ['Mr', 'Ms', 'Mrs', 'Miss'];
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/;
// en_GB inherits its personal names from the US English locale, and its city
// pattern builds places such as "Raynor-on-Simonis". These lists stay British.
const MALE_NAMES = [
  'Oliver', 'George', 'Harry', 'Noah', 'Jack', 'Leo', 'Arthur', 'Oscar',
  'Charlie', 'Thomas', 'James', 'William', 'Henry', 'Samuel', 'Daniel', 'Joseph',
];
const FEMALE_NAMES = [
  'Amelia', 'Isla', 'Olivia', 'Ava', 'Emily', 'Sophia', 'Mia', 'Grace',
  'Lily', 'Freya', 'Ella', 'Evie', 'Florence', 'Charlotte', 'Sophie', 'Hannah',
];
const LAST_NAMES = [
  'Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Johnson',
  'Davies', 'Patel', 'Wright', 'Walker', 'Thompson', 'White', 'Edwards',
  'Hughes', 'Green', 'Hall', 'Lewis', 'Harris', 'Clarke', 'Jackson', 'Wood',
];
const TOWNS = [
  'London', 'Manchester', 'Birmingham', 'Leeds', 'Bristol', 'Sheffield',
  'Liverpool', 'Newcastle upon Tyne', 'Nottingham', 'Leicester', 'Cardiff',
  'Edinburgh', 'Glasgow', 'Belfast', 'Oxford', 'Cambridge', 'York', 'Bath',
  'Norwich', 'Exeter', 'Brighton', 'Southampton', 'Reading', 'Coventry',
];

function nationalInsurance() {
  let number = '';
  do {
    let prefix = '';
    do {
      prefix = faker.helpers.arrayElement(NI_FIRST.split('')) + faker.helpers.arrayElement(NI_SECOND.split(''));
    } while (NI_PREFIXES.has(prefix));
    number = `${prefix}${faker.string.numeric(6)}${faker.helpers.arrayElement(['A', 'B', 'C', 'D'])}`;
  } while (MOCK_NI_NUMBERS.has(number));
  return number;
}

function birthDate(minAge: number, maxAge: number) {
  return dateParts(faker.date.birthdate({ min: minAge, max: maxAge, mode: 'age' }));
}

function personName(title: string) {
  const firstNames = title === 'Mr' ? MALE_NAMES : FEMALE_NAMES;
  return {
    firstName: faker.helpers.arrayElement(firstNames),
    lastName: faker.helpers.arrayElement(LAST_NAMES),
  };
}

function ukPostcode() {
  let postcode = '';
  do {
    postcode = faker.location.zipCode().toUpperCase().replace(/\s+/g, ' ').trim();
  } while (!POSTCODE.test(postcode) || postcode.length > 8);
  return postcode;
}

export function ukAddress(): UkAddress {
  const streets = faker.definitions.location.street_name ?? [];
  const streetName = faker.helpers.arrayElement(streets).replace(/[^a-zA-Z0-9 '-]/g, '');
  return {
    street: `${faker.number.int({ min: 1, max: 180 })} ${streetName}`.slice(0, 99),
    town: faker.helpers.arrayElement(TOWNS),
    postcode: ukPostcode(),
  };
}

function person(minAge: number, maxAge: number): PersonalDetailsInput {
  const born = birthDate(minAge, maxAge);
  const title = faker.helpers.arrayElement(TITLES);
  const { firstName, lastName } = personName(title);
  return {
    title,
    firstName,
    lastName,
    ...born,
    niNumber: nationalInsurance(),
    hoNumber: '',
    married: false,
  };
}

export function displayName(details: PersonalDetailsInput) {
  return [details.title, details.firstName, details.lastName].filter(Boolean).join(' ');
}

export function emailAddress(details: PersonalDetailsInput) {
  return faker.internet.email({
    firstName: details.firstName,
    lastName: details.lastName,
    provider: 'example.com',
  }).toLowerCase();
}

// Born well before the 66-year threshold, so savings offers "£16,000 or more".
export const patOlder = person(70, 88);
export const alexTaylor = person(25, 55);
export const samPartner = person(25, 55);
export const litigationFriend = person(30, 60);
export const feeManager = { firstName: 'Morgan', lastName: 'Hale', fullName: 'Morgan Hale' };
export const applicantAddress = ukAddress();
export const friendAddress = ukAddress();
export const applicantEmail = emailAddress(alexTaylor);

// DWP mock numbers from the staff app settings. A random NI is left out of
// this list so a benefits journey does not pick a mock outcome by accident.
export const dwpBenefitYesNi = 'SN789654A';
export const dwpBenefitNoNi = 'SN789654B';

export const standardFee = '100.00';
// Fee £100 and income £1,700 is outcome none: the applicant can pay the whole fee.
// The dumped part-payment application used this fee, which leaves an amount to pay.
export const partPaymentFee = '628.00';
export const partPaymentIncome = '1700';

