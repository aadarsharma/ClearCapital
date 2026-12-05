# ThinkCapital

ThinkCapital is a finance visualization web app built with **Next.js** that allows users to compare real estate and mutual fund investment projections over time. It shows the results in rupees as summary cards, a chart and a year-by-year table, taking into account appreciation, inflation, contributions and withdrawals.

## Features

- **Side-by-side projections** for real estate and mutual funds over 1 to 100 years.
- **Flexible inputs**, including year-by-year appreciation and inflation rates and a yearly step-up on contributions.
- **Summary cards** for final values, total invested and total withdrawn, with a warning if the mutual fund cannot cover a withdrawal.
- **Chart and table views** with Indian number formatting, and a chart view in today's money.
- **Rental income and taxes**, with values after tax if each investment were sold.
- **Like-for-like comparison** by optionally withdrawing from real estate too.
- **Shareable links** and **CSV download** of the yearly results.
- **Example data** to try the calculator in one click.
- **Dark mode** that follows your system setting, with a toggle that remembers your choice.
- **Responsive layout** for desktop and mobile.
- **Money Tracker**, a private local page described below.

## Money Tracker

A private page at `/tracker` for monthly finances, Zerodha stock performance and one savings goal. On your own computer it needs no setup. On Vercel it stays off until the settings under [Putting the tracker online](#putting-the-tracker-online) are in place. `npm run dev` and `npm start` accept connections from this computer only.

1. **Months:** enter income, total spent and month-end balances.
2. **Stocks:** import equity tradebook CSVs from Zerodha Console. Each download covers up to 365 days, and overlapping files are fine.
3. **Stocks:** import your holdings saved as CSV for current prices, and check the price date. An index CSV with Date and Close columns adds a comparison.
4. **Goal:** set a target amount and date.

On your computer, your record is saved unencrypted in `data/finances.json`, with the previous version beside it. `data/` and CSV and Excel files are excluded from git, so back them up somewhere private. Returns exclude brokerage, taxes and dividends. Splits, bonuses and transfers are not in the tradebook, so a mismatch with holdings hides the return.

### Putting the tracker online

Online, you sign in with one GitHub account and the record is encrypted before it is stored in Neon Postgres. Vercel runs the app and holds the key, so protect your Vercel and GitHub accounts with two-factor authentication.

1. In the Vercel project, open **Storage**, add a **Neon** database on the free plan and connect it to **Production** only. This sets `DATABASE_URL`; the name `THINKCAPITAL_DATABASE_URL`, from using that prefix, also works.
2. On GitHub, go to Settings, Developer settings, OAuth Apps, **New OAuth App**. Use your site's address as the homepage, and `<site address>/api/auth/callback/github` as the callback. Generate a client secret.
3. In Vercel, add these environment variables for **Production** only:

| Variable            | Value                                                   |
| ------------------- | ------------------------------------------------------- |
| `NEXTAUTH_URL`      | Your site's address, such as `https://example.vercel.app` |
| `NEXTAUTH_SECRET`   | Output of `openssl rand -base64 32`                     |
| `TRACKER_KEY`       | Output of `openssl rand -base64 32`, run again          |
| `GITHUB_ID`         | The OAuth app's client ID                               |
| `GITHUB_SECRET`     | The OAuth app's client secret                           |
| `ALLOWED_GITHUB_ID` | Your numeric GitHub ID, from `gh api user --jq .id`     |

4. Redeploy the latest production deployment.

Keep a copy of `TRACKER_KEY` in a password manager: without it the online record cannot be read. Your computer and the website keep separate records. To move one to the other, use **Download backup** on one and **Restore backup** on the other.

## Technologies Used

- **Next.js 15** and **React 18** with TypeScript
- **Recharts** for the chart
- **Tailwind CSS** and **shadcn/ui** components

## Getting Started

### Prerequisites

- **Node.js** 26.x, as set in `package.json` and used for deployment. Older versions from 22.6 may work locally but npm will warn.
- **npm**

### Installation

```bash
git clone https://github.com/aadarsharma/ThinkCapital.git
cd ThinkCapital
npm install
npm run dev
```

Then open `http://localhost:3000`.

### Scripts

| Command         | What it does                      |
| --------------- | --------------------------------- |
| `npm run dev`   | Starts the development server     |
| `npm run build` | Creates a production build        |
| `npm start`     | Serves the production build       |
| `npm test`      | Runs the calculation and format tests |
| `npm run lint`  | Checks the code with ESLint       |

## Usage

1. Enter your inputs, or select **Try an example**.
2. Select **Calculate**.
3. Read the summary cards, then switch between **Chart** and **Table** for the yearly detail.

| Input                    | Meaning                                                        |
| ------------------------ | -------------------------------------------------------------- |
| Principal                | Starting amount, applied to each investment                    |
| Duration                 | Number of years (required)                                     |
| Real estate appreciation | Percent a year: one rate, or a comma-separated list by year    |
| Mutual fund CAGR         | Percent a year                                                 |
| Inflation                | Percent a year: one rate, or a comma-separated list by year    |
| Monthly contribution     | Amount added to each investment every month                    |
| Yearly step-up           | Percent increase in contributions from year 2                  |
| Rental yield             | Percent of property value a year, after upkeep and vacancies   |
| Tax on rent              | Flat percent of rental income                                  |
| Capital gains tax        | Flat percent on gains, set separately for each investment      |
| Annual withdrawal        | Amount in today's money received after tax, from the mutual fund |
| Also withdraw from real estate | Takes the same withdrawal from real estate too           |

**Copy link** puts your inputs in the URL, so anyone with the link can see them.

## How the Projection Works

Year 0 is the principal. For each following year:

1. The year's contribution is 12 times the monthly contribution, increased by the step-up from year 2.
2. Rent is the rental yield on the property's value at the start of the year. It is taxed, and the rest is reinvested in real estate.
3. Each investment grows by its rate, then the contribution is added. A contribution therefore earns no return in the year it is made.
4. The withdrawal is the annual amount multiplied by cumulative inflation up to that year.
5. The withdrawal is taken from the mutual fund, and from real estate if you chose that. Enough is sold to leave that amount after capital gains tax. A balance never goes below zero, and any uncovered amount is reported as a shortfall.
6. Capital gains tax applies to value above cost. Cost is the principal, contributions and reinvested rent, averaged across the holding, so each sale carries the same share of gain.
7. **After tax if sold** is the balance minus capital gains tax on its remaining gain.
8. Values in today's money are divided by cumulative inflation.

Yearly rates and the step-up are limited to -100% to 100%, except inflation, which is limited to -50% to 100%.

If a rate list is shorter than the duration, its last rate repeats. An empty rate field counts as 0%.

By default withdrawals do not apply to real estate. Applying them assumes part of a property can be sold each year, which is rarely practical. Taxes are simplified to flat rates: holding periods, exemptions, indexation, surcharges and loss offsets are not modelled. Fees and transaction costs such as stamp duty are ignored. Results are illustrations, not financial advice.

## Project Structure

```plaintext
ThinkCapital/
├── app/
│   ├── layout.tsx              # Root layout, fonts and metadata
│   ├── page.tsx                # Main page
│   ├── tracker/                # Money Tracker page
│   ├── api/tracker/            # Reads and saves the tracker record
│   └── globals.css             # Global styles
├── components/
│   ├── FinancialForm.tsx       # Input form
│   ├── Logo.tsx                # Rupee logo
│   ├── ResultsActions.tsx      # Copy link and CSV download
│   ├── ResultsSummary.tsx      # Summary cards and shortfall warnings
│   ├── ProjectionChart.tsx     # Line chart
│   ├── ResultsTable.tsx        # Year-by-year table
│   ├── ThemeToggle.tsx         # Light and dark mode switch
│   ├── tracker/                # Money Tracker screens
│   └── ui/                     # shadcn/ui components
└── lib/
    ├── projections.ts          # Projection calculations
    ├── tracker/                # Tracker calculations, imports and storage
    ├── form.ts                 # Form parsing, validation and share links
    ├── csv.ts                  # CSV export
    ├── format.ts               # Rupee formatting
    ├── theme.ts                # Theme setup
    ├── *.test.ts               # Tests
    └── utils.ts                # Class name helper
```

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature-branch`).
3. Make your changes and commit them (`git commit -m 'Add some feature'`).
4. Push to the branch (`git push origin feature-branch`).
5. Open a pull request.

## Contact

For questions or suggestions, please reach out at [adarsharma56763@gmail.com](mailto:adarsharma56763@gmail.com).
