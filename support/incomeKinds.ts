const APPLICANT_LABELS: Record<string, string> = {
  wage: 'Wages before tax and National Insurance are taken off',
  net_profit: 'Net profits from self employment',
  child_benefit: 'Child Benefit',
  working_credit: 'Working Tax Credit',
  child_credit: 'Child Tax Credit',
  maintenance_payments: 'Maintenance payments',
  jsa: 'Contribution-based Jobseekers Allowance (JSA)',
  esa: 'Contribution-based Employment and Support Allowance (ESA)',
  universal_credit: 'Universal Credit',
  pensions: 'Pensions (state, work, private, pension credit (savings credit))',
  rent_from_cohabit: 'Rent from anyone living with the applicant',
  rent_from_properties: 'Rent from other properties the applicant owns',
  cash_gifts: 'Cash gifts - include all one off payments',
  financial_support: 'Financial support from family - include all one off payments',
  loans: 'Loans',
  other_income: 'Other income - For example, income from online selling or from dividend or interest payments',
  none_of_the_above: 'None of the above',
};

const PARTNER_LABELS: Record<string, string> = {
  ...APPLICANT_LABELS,
  rent_from_cohabit: 'Rent from anyone living with the partner',
  rent_from_properties: 'Rent from other properties the partner owns',
};

export function applicantIncomeKindLabel(kind: string) {
  const label = APPLICANT_LABELS[kind];
  if (!label) {
    throw new Error(`Unknown applicant income kind "${kind}"`);
  }
  return label;
}

export function partnerIncomeKindLabel(kind: string) {
  const label = PARTNER_LABELS[kind];
  if (!label) {
    throw new Error(`Unknown partner income kind "${kind}"`);
  }
  return label;
}

const PUBLIC_LABELS: Record<string, string> = {
  wage: 'Wages before tax and National Insurance are taken off',
  net_profit: 'Net profits from self employment',
  child_benefit: 'Child Benefit',
  working_credit: 'Working Tax Credit',
  child_credit: 'Child Tax Credit',
  maintenance_payments: 'Maintenance payments',
  jsa: 'Contribution-based Jobseekers Allowance (JSA)',
  esa: 'Contribution-based Employment and Support Allowance (ESA)',
  universal_credit: 'Universal Credit',
  pensions: 'Pensions (state, work, private, pension credit (savings credit))',
  rent_from_cohabit: 'Rent from anyone living with you',
  rent_from_properties: 'Rent from other properties you own',
  cash_gifts: 'Cash gifts',
  financial_support: 'Financial support from others',
  loans: 'Loans',
  other_income: 'Other income',
  none_of_the_above: 'None of the above',
};

export function publicIncomeKindLabel(kind: string) {
  const label = PUBLIC_LABELS[kind];
  if (!label) {
    throw new Error(`Unknown public income kind "${kind}"`);
  }
  return label;
}
