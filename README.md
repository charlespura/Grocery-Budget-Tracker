# Grocery Budget Tracker
<img width="800" height="500" alt="Screenshot 2026-04-03 at 1 05 12 AM" src="https://github.com/user-attachments/assets/e013fde1-efc7-4275-bf0c-4c4253910c20" />
<img width="800" height="500" alt="Screenshot 2026-04-03 at 1 05 29 AM" src="https://github.com/user-attachments/assets/66164cc8-42ac-47f4-81e5-0657b2e0cb7c" />

A responsive grocery planning app built with React, TypeScript, and Vite. It works offline with `localStorage`, supports multiple grocery lists with individual budgets, and includes a barcode scanner flow with manual price entry.

## Features

- Multiple grocery lists such as weekly, party, or emergency lists
- Separate budget per list
- Real-time total spent and remaining budget
- Item tracking with:
  - name
  - quantity
  - price
  - category
  - purchased status
  - optional barcode
- Barcode scanner using the device camera
- Manual price entry after scanning
- Category filtering and sorting
- JSON import and export
- Auto-save with `localStorage`
- History for completed grocery lists
- Analytics dashboard for spending trends
- Responsive UI for desktop and mobile

## Tech Stack

- React
- TypeScript
- Vite
- `html5-qrcode`
- `date-fns`
- `recharts`

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── AnalyticsPanel.tsx
│   ├── App.tsx
│   ├── main.tsx
│   ├── styles.css
│   └── vite-env.d.ts
├── .gitignore
├── index.html
├── package.json
├── skills.md
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Requirements

- Node.js 20 or newer recommended
- npm

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the development server

```bash
npm run dev
```

Vite will print a local URL, usually:

```text
http://localhost:5173/
```

Open that URL in your browser.

## Available Scripts

### Start development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

The production files will be generated in:

```text
dist/
```

### Preview the production build locally

```bash
npm run preview
```

## How to Use the App

### Create a grocery list

1. Enter a list name.
2. Enter a budget amount.
3. Click `Create List`.

### Add an item manually

1. Select the active grocery list.
2. Fill in the item name, quantity, price, and category.
3. Optionally mark it as purchased.
4. Click `Save Item`.

### Add an item with barcode scanning

1. Click `Scan Barcode`.
2. Allow camera access in the browser.
3. Scan the product barcode.
4. Confirm or edit the item details.
5. Enter the price manually.
6. Save the item.

### Save a list to history

1. Open the active list.
2. Click `Save to History`.
3. The list will move into the history section.

### Duplicate a previous list

1. Scroll to the `History` section.
2. Click `Duplicate` on any previous list.
3. A reusable copy will be added back to the active lists.

### Export your data

1. Click `Export JSON`.
2. A backup file will download to your device.

### Import your data

1. Click `Import JSON`.
2. Select a previously exported backup file.
3. The app will restore your saved data.

## Offline Storage

This app stores data in the browser using `localStorage`.

- No backend is required
- No login is required
- Data stays available after refresh
- Data is browser-specific unless exported and imported manually

## Barcode Scanner Notes

- The barcode scanner uses `html5-qrcode`
- Camera access typically works on:
  - `localhost`
  - HTTPS deployments
- Some browsers may block camera access on plain HTTP
- If camera access fails, you can still enter barcode data manually

## Mobile Support

The interface is designed to work on both desktop and mobile.

- Responsive layout
- Mobile-friendly controls
- Full-width actions on smaller screens
- Camera scanning works better on mobile devices with supported browsers

## GitHub Pages Deployment

This repository already includes a GitHub Actions workflow:

- [.github/workflows/deploy.yml](/Applications/XAMPP/xamppfiles/htdocs/GithubProject/GroceryBudgetTracker/.github/workflows/deploy.yml)

### Deploy steps

1. Push the project to GitHub.
2. Make sure your default branch is `main`.
3. Open your repository on GitHub.
4. Go to `Settings > Pages`.
5. Set the source to `GitHub Actions`.
6. Push to `main` or run the workflow manually.

The workflow will:

- install dependencies
- build the app
- upload the `dist` folder
- deploy the site to GitHub Pages

## Important Vite Base Path Note

The Vite config automatically adjusts the base path during GitHub Actions builds so GitHub Pages asset URLs work for repository pages.

Configured in:

- [vite.config.ts](/Applications/XAMPP/xamppfiles/htdocs/GithubProject/GroceryBudgetTracker/vite.config.ts)

## Common Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Troubleshooting

### Numeric input starts with `0`

This has already been fixed in the app by storing form input as strings while typing and converting to numbers only when saving.

### Camera does not open

- Check browser camera permissions
- Use `localhost` in development
- Use HTTPS in production
- Try a modern Chrome, Edge, Safari, or Firefox version

### Old data appears after code changes

The app uses `localStorage`. If old sample data remains, clear the site storage in your browser or import a new backup file.

## Future Improvements

- PWA install support
- Better barcode product name lookup with an external API
- More advanced analytics filters
- Drag-and-drop list organization
- User accounts and cloud sync

## License

This project is licensed under the MIT License.

See [LICENSE](/Applications/XAMPP/xamppfiles/htdocs/GithubProject/GroceryBudgetTracker/LICENSE).

---

Built by [Charles Pura](https://charlespuraportfolio.vercel.app) · [GitHub](https://github.com/charlespura)
