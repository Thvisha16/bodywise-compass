# BodyWise Compass

A personalised product routine and progress companion inspired by Be Bodywise. BodyWise Compass is an independent educational prototype. Its guidance does not diagnose conditions or prescribe treatment.

## Run locally

Use Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Select a concern to set up a routine, or choose **Explore live demo** to open a dashboard with 14 fictional check-ins. In the demo, open today’s check-in and select **Irritated** to see how the Compass prioritises comfort. **Reset demo** restores the fictional data.

```sh
npm test
npm run build
npm run preview
```

The production build is in `dist/`. The app uses React, Vite, TypeScript, Tailwind CSS, Lucide, Recharts and React Router’s HashRouter.

## Deploy with Vercel

1. Import the GitHub repository in Vercel and select **Vite** as the framework preset.
2. Use the repository root, Node.js 22.x or later, `npm ci` for installation, `npm run build` for the build and `dist` as the output directory.
3. Deploy. No environment variables, credentials, backend, or rewrite rules are needed. To open the demo directly, append `/#/demo/progress` to the deployment URL.

## Data and guidance

The app saves answers as you select them. It stores product, dates, optional purchase price and check-ins in localStorage on the current browser. There is no sign-in, analytics, or server-side data storage. Each supported product keeps its own history. Demo and personal data use separate storage keys. Clearing site data removes both.

The Compass gives priority to current irritation and repeated recent discomfort. Worsening, several days without noticeable change, or several skipped days can prompt a routine review. These rules guide reflection. Product information and packshots are referenced from the official pages below. Product directions and formulations can vary by pack.

- [1% Salicylic Acid Body Wash](https://bebodywise.com/product/1-salicylic-acid-body-wash)
- [4% AHA BHA Underarm Roll-On, fragrance-free](https://bebodywise.com/product/4-aha-bha-underarm-roll-on-no-fragrance)
- [Advanced Hair Growth Serum](https://bebodywise.com/product/hair-growth-serum-30ml-xp-1)
- [10% Urea Body Lotion](https://bebodywise.com/product/10-urea-lotion)
- [NHS guidance on skin reactions](https://www.nhs.uk/conditions/contact-dermatitis/symptoms/)
- [NHS guidance on emergency symptoms](https://www.nhs.uk/conditions/anaphylaxis/)

The landing portrait is generated. DM Sans and Playfair Display are served locally under their [DM Sans](public/fonts/DM-Sans-OFL.txt) and [Playfair Display](public/fonts/Playfair-Display-OFL.txt) font licences.
