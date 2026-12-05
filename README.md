# ClearCapital

ClearCapital is a finance visualization web app built with **Next.js** that allows users to compare real estate and mutual fund investment projections over time. It shows the results in rupees as summary cards, a chart and a year-by-year table, taking into account appreciation, inflation, contributions and withdrawals.

## Features

- **Side-by-side projections** for real estate and mutual funds over 1 to 100 years.
- **Flexible inputs**, including year-by-year appreciation and inflation rates and a yearly step-up on contributions.
- **Summary cards** for final values, total invested and total withdrawn, with a warning if the mutual fund cannot cover a withdrawal.
- **Chart and table views** with Indian number formatting, and a chart view in today's money.
- **Like-for-like comparison** by optionally withdrawing from real estate too.
- **Shareable links** and **CSV download** of the yearly results.
- **Example data** to try the calculator in one click.
- **Responsive layout** for desktop and mobile.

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
git clone https://github.com/aadarsharma/ClearCapital.git
cd ClearCapital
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
| Annual withdrawal        | Amount in today's money, taken from the mutual fund            |
| Also withdraw from real estate | Takes the same withdrawal from real estate too           |

**Copy link** puts your inputs in the URL, so anyone with the link can see them.

## How the Projection Works

Year 0 is the principal. For each following year:

1. The year's contribution is 12 times the monthly contribution, increased by the step-up from year 2.
2. Each investment grows by its rate, then the contribution is added. A contribution therefore earns no return in the year it is made.
3. The withdrawal is the annual amount multiplied by cumulative inflation up to that year.
4. The withdrawal is subtracted from the mutual fund, and from real estate if you chose that. A balance never goes below zero, and any uncovered amount is reported as a shortfall.
5. Values in today's money are divided by cumulative inflation.

If a rate list is shorter than the duration, its last rate repeats. An empty rate field counts as 0%.

By default withdrawals do not apply to real estate. Applying them assumes part of a property can be sold each year, which is rarely practical. The model also ignores taxes, fees, rental income and transaction costs. Results are illustrations, not financial advice.

## Project Structure

```plaintext
ClearCapital/
├── app/
│   ├── layout.tsx              # Root layout, fonts and metadata
│   ├── page.tsx                # Main page
│   └── globals.css             # Global styles
├── components/
│   ├── FinancialForm.tsx       # Input form
│   ├── ResultsActions.tsx      # Copy link and CSV download
│   ├── ResultsSummary.tsx      # Summary cards and shortfall warnings
│   ├── ProjectionChart.tsx     # Line chart
│   ├── ResultsTable.tsx        # Year-by-year table
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── projections.ts          # Projection calculations
│   ├── form.ts                 # Form parsing, validation and share links
│   ├── csv.ts                  # CSV export
│   ├── format.ts               # Rupee formatting
│   ├── *.test.ts               # Tests
│   └── utils.ts                # Class name helper
└── public/                     # Static assets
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
