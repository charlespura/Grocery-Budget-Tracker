# Grocery Budget Tracker Features and Frontend Skills

## Project Feature Set

### 1. Multi-Grocery List Management
- Create multiple grocery lists such as Weekly, Party, and Emergency.
- Switch between lists easily.
- Assign a separate budget to each list.

### 2. Budget Limit per List
- Set a peso-based budget for every list.
- Display total spent, remaining budget, and over-budget warnings.

### 3. Item Tracking with Details
- Track item name, quantity, price, and category.
- Mark items as purchased with a checkbox or toggle.

### 4. Barcode Scanner with Manual Price Entry
- Scan products using the device camera.
- Use `html5-qrcode` or `QuaggaJS` for barcode detection.
- After scanning, store the barcode ID and optionally prefill the item name.
- Let the user manually enter the price before saving.
- Works offline and remains compatible with `localStorage`.

### 5. Real-Time Total Calculation
- Recalculate total cost instantly when items are added, edited, deleted, or marked purchased.
- Show item counts and current list totals in real time.

### 6. Category Filtering and Sorting
- Filter items by category.
- Sort by name, price, or purchased status.

### 7. Import and Export Data
- Export app data as JSON for backup or transfer.
- Import JSON data to restore lists and history.

### 8. Auto Save with localStorage
- Persist grocery lists automatically without requiring login.
- Restore data after refresh or browser restart.

### 9. History and Previous Lists
- Save completed grocery lists for later review.
- View previous spending records.
- Duplicate old lists to reuse them.

### 10. Simple Analytics Dashboard
- Show weekly and monthly spending summaries.
- Highlight the most expensive category.
- Track the most frequently purchased items.

## Why This Project Is Strong

- No backend is required.
- It works well offline.
- It is mobile-friendly, including camera-based scanning.
- The barcode workflow makes it stand out as a portfolio project.

## Frontend Skills and Tech Stack

### Core Technologies

#### React Ecosystem
- `React 18+` for component-based UI and hooks.
- `React Router v6` for multi-list navigation and page structure.
- `React Context API` for shared application state.
- Custom hooks for reusable list, budget, scanner, and persistence logic.

#### State Management
- `useReducer` plus Context for list and item operations.
- `localStorage` for persistent offline data.
- Suggested hooks:
  - `useLocalStorage`
  - `useBudget`
  - `useBarcodeScanner`

### UI and UX Implementation

#### Styling
- `Tailwind CSS` for responsive styling.
- `Framer Motion` for transitions and interactive feedback.
- `Headless UI` for accessible modal, tab, and popover primitives.

#### UI Patterns
- Mobile-first layout.
- List cards with clear actions and budget summaries.
- Budget indicator with progress state and warning colors.
- Item rows optimized for touch interaction.
- Category badges for quick scanning.
- Floating action button for adding items.
- Bottom navigation for list switching on mobile.

## Key Feature Libraries

### Barcode Scanner
- `html5-qrcode` for camera-based scanning.
- `react-webcam` as an optional preview or fallback.
- A custom modal for scan flow and manual price input.

### Data Management
- `file-saver` for JSON export downloads.
- `date-fns` for history and analytics date handling.
- `recharts` for simple spending visualizations.

### UX Enhancements
- `react-hot-toast` for save, warning, and scan notifications.
- `react-spinners` for loading states during camera setup or scanning.
- `sweetalert2` for destructive-action confirmations.

### Form Handling and Validation
- `react-hook-form` for item forms and scanner entry forms.
- `zod` for JSON import validation and input schemas.

### Performance
- `React.memo` for large item lists where needed.
- Targeted use of `useMemo` and `useCallback` for expensive calculations.
- `react-window` if lists grow large enough to need virtualization.

### Progressive Web App Options
- `vite-plugin-pwa` for installable app support.
- Service workers for improved offline behavior.
- Web app manifest for home screen installation.

## Development Tools

### Build and Deploy
- `Vite` for local development and production builds.
- Environment variables for scanner-related configuration if needed.

### Code Quality
- `ESLint` and `Prettier` for consistency.
- `Husky` for pre-commit checks if the project grows.

## Recommended Folder Structure

```text
src/
├── components/
│   ├── ListManager/
│   ├── BarcodeScanner/
│   ├── BudgetIndicator/
│   ├── Analytics/
│   └── common/
├── contexts/
│   └── GroceryContext.jsx
├── hooks/
│   ├── useLocalStorage.js
│   ├── useBarcodeScanner.js
│   └── useBudget.js
├── utils/
│   ├── calculations.js
│   ├── exportImport.js
│   └── categories.js
└── styles/
    └── globals.css
```

## Mobile-First Breakpoints

```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
```

## Accessibility Requirements

- Add ARIA labels to interactive controls.
- Support keyboard navigation for scan actions and dialogs.
- Keep visible focus styles.
- Ensure budget warnings maintain accessible contrast.

## Browser Support

- Latest two versions of Chrome, Firefox, and Safari.
- Mobile Safari on iOS and Chrome on Android.
- Camera features should run on `localhost` or HTTPS.

## Performance Targets

- Lighthouse score of 90 or higher.
- First paint under 1.5 seconds.
- Time to interactive under 3 seconds.
- Scan response target under 500ms.

## Why This Stack Works

- `React` keeps the UI modular and reusable.
- `Tailwind CSS` speeds up responsive styling.
- Context plus `useReducer` avoids unnecessary state-library complexity.
- `html5-qrcode` gives reliable barcode support for a standout feature.
- `localStorage` enables true offline persistence.
- `Vite` keeps development fast.

## Suggested Setup Commands

```bash
npm create vite@latest grocery-app -- --template react
npm install tailwindcss framer-motion react-router-dom
npm install html5-qrcode react-hook-form zod
npm install date-fns recharts react-hot-toast
```

## Implementation Note

Start with `localStorage` and Context-based list management, then add the barcode scanner flow with manual price entry. That keeps the architecture simple while still delivering the strongest portfolio feature.
