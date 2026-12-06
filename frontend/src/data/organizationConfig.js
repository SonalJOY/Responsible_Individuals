/**
 * Centralized Brand Identity & Configurable Trust Indicators
 * Responsible Individuals NGO
 *
 * Note: Official 80G registration details (URN / certificate number) can be configured
 * below once formally supplied and approved by the organization. Do not populate
 * unverified or placeholder certificate numbers.
 */

export const BRAND_IDENTITY = {
  organizationName: 'RESPONSIBLE INDIVIDUALS',
  tagline: 'Touching Lives!',
  heroLabel: 'Building Responsible Communities',
};

export const TAX_80G_CONFIG = {
  title: '80G Tax Deductible Financials',
  // Set to the official approved 80G registration string once provided by the NGO
  registrationDetails: null,
};

export const HERO_TRUST_INDICATORS = [
  {
    id: 'tax-80g',
    label: TAX_80G_CONFIG.registrationDetails
      ? `${TAX_80G_CONFIG.title} — ${TAX_80G_CONFIG.registrationDetails}`
      : TAX_80G_CONFIG.title,
  },
  {
    id: 'transparency',
    label: 'Transparent and Data-Driven Actions',
  },
  {
    id: 'audited',
    label: 'Audited',
  },
];
