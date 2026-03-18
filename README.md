# SecureBill

SecureBill is a React Native plus Expo billing app with a Tauri desktop wrapper for local-first shop management. It is built around Dexie storage and focuses on day-to-day billing, purchases, stock movement, dues tracking, supplier balances, and printable invoices.

## Highlights

- Sales invoicing with item-wise entry, payment status, payment type, invoice preview, and print support
- Purchase entry with stock updates, supplier dues, and payment tracking
- Inventory ledger with stock transaction history from sales and purchases
- Customer and supplier balance management with detail views
- Daybook and dashboard views for cash in, cash out, opening balance, and daily breakdown
- Settings for company profile, payment methods, data reset, and local backup and restore
- Tauri desktop shell for a more app-like workflow on macOS and other desktop targets

## Stack

- Expo 54
- React 19
- React Native Web
- Dexie
- Tauri 2

## Project Structure

- `src/layout` app shell, header, sidebar, action panel
- `src/screens` dashboard, invoices, purchases, inventory, customers, suppliers, settings, and add flows
- `src/storage` Dexie schema and business services
- `src/common` shared helpers such as universal search and print helpers
- `src-tauri` desktop wrapper configuration and Rust entrypoint

## Run Locally

Install dependencies:

```bash
npm install
```

Start Expo web:

```bash
npm run web
```

Run the Tauri desktop app:

```bash
npx tauri dev
```

## Build Notes

- Tauri dev is configured to use Expo web on `http://localhost:8081/?platform=web`
- Desktop packaging uses `npx expo export --platform web`
- The app uses local Dexie storage, so data is stored on-device per browser or desktop app profile
- `src-tauri/target/` is generated automatically when Tauri or Cargo builds the desktop app; it should stay out of git because it is local build output, large, and machine-specific

## Tauri Setup

Anyone cloning the repo can generate the Tauri build files locally. The `src-tauri/target/` folder is not required in the repository.

Install dependencies and run the desktop app:

```bash
npm install
npx tauri dev
```

Build the desktop app:

```bash
npx tauri build
```

If Rust is not installed yet, install Rust first so Cargo is available before running the Tauri commands.

## Data and Backup

- Business data is stored locally in Dexie
- Settings includes data reset controls
- Settings also includes local backup and restore for the app database snapshot

## Status

This repository contains active in-progress work on billing, purchases, inventory, daybook, desktop support, printing, and backup workflows.
