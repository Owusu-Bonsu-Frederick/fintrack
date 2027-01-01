# FinTrack

A browser-based personal finance dashboard for managing income, expenses, budgets and savings goals in Ghana cedis (GH₵).

FinTrack brings everyday financial records and planning into a single workspace. It runs as a React application and stores records locally in the browser, without requiring a backend account or bank integration.

**[Try the live demo on Netlify](https://fintrack-fob.netlify.app/)**

## Features

- **Dashboard:** monthly income, spending and net savings, six-month income and expense trends, category breakdowns and recent transactions.
- **Transactions:** record income and expenses, select categories, filter by month or category and delete individual records.
- **Analytics:** daily spending, average daily expenditure, top spending category and savings rate for the selected month.
- **Budgets:** an independent editable monthly spending limit, category allocations, unallocated and overallocated amounts, spending progress and historical monthly snapshots.
- **Savings goals:** set targets, record contributions and track progress.
- **Data management:** delete transactions for a specific month, clear transaction history without losing goals or budget settings, or reset FinTrack's own data.

## Screenshots

The screenshots below show the running application with fictional demonstration records. New installations start without sample transactions.

![FinTrack dashboard with sample monthly totals, charts and goals](docs/screenshots/dashboard.png)

| Transactions | Analytics |
| --- | --- |
| ![Transaction history](docs/screenshots/transactions.png) | ![Spending analytics](docs/screenshots/analytics.png) |

| Budgets | Savings goals |
| --- | --- |
| ![Category budgets and monthly history](docs/screenshots/budgets.png) | ![Savings goal progress](docs/screenshots/savings-goals.png) |

[Mobile dashboard screenshot](docs/screenshots/mobile-dashboard.png)

## Technology

| Area | Implementation |
| --- | --- |
| Application | React 19, JavaScript |
| Build tooling | Vite 8 |
| Styling | Tailwind CSS |
| Charts | Recharts |
| State | React Context and state hooks |
| Persistence | Browser localStorage |
| Testing | Node.js test runner and JSDOM |
| Continuous integration | GitHub Actions |

## Getting started

### Prerequisites

- Node.js 24 (the version used in CI)
- npm

### Installation

```bash
git clone https://github.com/Owusu-Bonsu-Frederick/fintrack.git
cd fintrack
npm ci
npm run dev
```

Open the local URL shown in the terminal. No API keys, database setup or environment variables are required.

### Production build

```bash
npm run build
npm run preview
```

The generated static application is in `dist/`.

## Architecture

The application uses shared React state for financial records. Components request updates through the finance provider; pure calculation helpers reconcile historical budget totals and selected-month analytics. Storage effects persist the resulting records under FinTrack-specific keys in localStorage.

```mermaid
flowchart LR
    UI["React views and forms"] -->|Actions| Provider["Finance provider"]
    Provider -->|Records and selected month| UI
    Provider --> Helpers["Finance calculation helpers"]
    Helpers -->|Reconciled totals| Provider
    Provider -->|Persist| Storage[("Browser localStorage")]
    Storage -->|Initial state| Provider
```

```text
src/
  components/       Dashboard, transactions, budgets, analytics and goals
  context/
    FinanceContext.jsx   Shared state, actions and persistence
    financeData.js       Historical budget and date calculations
    useFinance.js        Context and consumer hook
  App.jsx                Application shell and navigation
tests/
  financeData.test.mjs   Calculation regression tests
  app.test.mjs           Production bundle integration tests
.github/workflows/
  ci.yml                 Installation, lint, build and test checks
docs/screenshots/        Application screenshots
```

## Engineering and verification

Run the checks locally:

```bash
npm run lint
npm test
```

`npm test` builds the application before running calculation and integration tests. To run only calculation tests, use `npm run test:unit`.

The regression suite checks financial data consistency, month boundaries (including leap years), the preservation of savings goals and budgets, independent monthly limits and allocation warnings, legacy sample cleanup and scoped application reset. Integration tests exercise the production JavaScript bundle in JSDOM; they do not replace real browser visual testing.

The CI workflow is configured to run on pull requests into `main`, pushes to `main` and manual runs.

## Data and limitations

- Records are stored in the current browser profile. There is no server-side account, synchronisation or automatic backup.
- Clearing browser site data can permanently remove records. There is currently no export/import facility.
- Local storage is not encrypted by FinTrack. Do not treat it as a secure vault.
- Historical expenditure is calculated from the remaining transactions. Recorded overall and category limits are retained while historical transactions exist; removing all transactions for a month removes its transaction-derived snapshot. Historical budgets are read-only.
- Budgets start with suggested category limits. The initial monthly limit equals the sum of the existing category limits and can be edited independently from **Budgets → Edit monthly budget**. The monthly spending limit and allocations carry forward until changed; allocating more than the overall limit shows a warning without changing the saved plan.
- FinTrack uses Ghana cedis and does not connect to banks, execute payments or provide financial advice.

## Author

**Frederick Owusu Bonsu** — [GitHub](https://github.com/Owusu-Bonsu-Frederick)
