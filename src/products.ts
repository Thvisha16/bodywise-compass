export const products = [
  {
    id: 'wash', concern: 'Body Acne', name: '1% Salicylic Acid Body Wash', family: 'Exfoliating body wash',
    summary: 'For body breakouts and bumps', image: '/images/wash.webp', tone: 'wash',
    intended: 'A rinse-off exfoliating wash for the body, marketed for clogged pores, body breakouts and bumps.',
    limits: 'Persistent or painful breakouts can have several causes. This wash may not address the cause of yours.',
    precaution: 'The brand recommends patch testing before first use. Follow the pack directions and stop if irritation occurs.',
    observation: 'Look for a pattern in breakouts and bumps across several check-ins. Record dryness or stinging separately.',
    source: 'https://bebodywise.com/product/1-salicylic-acid-body-wash',
  },
  {
    id: 'serum', concern: 'Hair Growth', name: '3% Redensyl & Rosemary Hair Growth Serum', family: 'Leave-on scalp serum',
    summary: 'For thinning hair and scalp care', image: '/images/serum.webp', tone: 'serum',
    intended: 'The brand lists this leave-on scalp product as Advanced Hair Growth Serum. Its listed formula includes 3% Redensyl and 3% rosemary.',
    limits: 'A scalp serum cannot identify the cause of shedding. Sudden or patchy hair loss warrants professional assessment.',
    precaution: 'The brand lists the serum for ages 18 and above. Follow the scalp application directions on your pack and stop if irritation develops.',
    observation: 'A short check-in streak can help you track scalp comfort. The product page describes hair changes over months, so a few days of entries are too early to judge.',
    source: 'https://bebodywise.com/product/hair-growth-serum-30ml-xp-1',
  },
  {
    id: 'roll-on', concern: 'Underarm Care', name: '4% AHA BHA Underarm Roll-On', family: 'Fragrance-free underarm roll-on',
    summary: 'For underarm odour and uneven tone', image: '/images/roll-on.webp', tone: 'roll-on',
    intended: 'An exfoliating underarm roll-on that the brand markets for odour and uneven tone. This reference is the fragrance-free variant.',
    limits: 'Changes in underarm colour can have different causes. Cosmetic results vary.',
    precaution: 'Let the roll-on dry after application. The brand advises waiting 6–12 hours after waxing. Pause if irritation develops.',
    observation: 'Odour and uneven tone can change at different rates. Pick one as your reference when you rate improvement.',
    source: 'https://bebodywise.com/product/4-aha-bha-underarm-roll-on-no-fragrance',
  },
  {
    id: 'lotion', concern: 'Dry Skin', name: '10% Urea Body Lotion', family: 'Moisturising body lotion',
    summary: 'For rough, dry or flaky skin', image: '/images/lotion.webp', tone: 'lotion',
    intended: 'A moisturising body lotion marketed for dry, rough and flaky skin.',
    limits: 'Persistent cracking, inflammation or a rash may need care beyond a moisturiser.',
    precaution: 'The brand recommends patch testing and avoiding use if you notice redness, itching or irritation.',
    observation: 'Notice whether tightness, flaking or roughness changes over time. Record itching or stinging under comfort.',
    source: 'https://bebodywise.com/product/10-urea-lotion',
  },
] as const;

export type Product = (typeof products)[number];
export type ProductId = Product['id'];

export function getProduct(id: ProductId): Product {
  return products.find((product) => product.id === id) ?? products[0];
}

export const safetySource = 'https://www.nhs.uk/conditions/contact-dermatitis/symptoms/';
