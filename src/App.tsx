import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { format, isWithinInterval, startOfMonth, startOfWeek } from "date-fns";

type Category =
  | "Produce"
  | "Meat"
  | "Dairy"
  | "Pantry"
  | "Frozen"
  | "Snacks"
  | "Drinks"
  | "Household"
  | "Other";

type SortKey = "name" | "price" | "purchased";

type GroceryItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  category: Category;
  purchased: boolean;
  barcode?: string;
  createdAt: string;
};

type GroceryList = {
  id: string;
  name: string;
  budget: number;
  items: GroceryItem[];
  createdAt: string;
};

type HistoryList = GroceryList & {
  completedAt: string;
};

type AppState = {
  lists: GroceryList[];
  history: HistoryList[];
  activeListId: string;
};

type ItemDraft = {
  name: string;
  quantity: string;
  price: string;
  category: Category;
  purchased: boolean;
  barcode: string;
};

const STORAGE_KEY = "grocery-budget-tracker:v1";
const CATEGORIES: Category[] = [
  "Produce",
  "Meat",
  "Dairy",
  "Pantry",
  "Frozen",
  "Snacks",
  "Drinks",
  "Household",
  "Other",
];

const COLORS = ["#0f766e", "#ea580c", "#0891b2", "#65a30d", "#7c3aed", "#dc2626"];
const AnalyticsPanel = lazy(() => import("./AnalyticsPanel"));

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function createStarterState(): AppState {
  const now = new Date().toISOString();
  return {
    activeListId: "list-weekly",
    history: [
      {
        id: "history-last-week",
        name: "Last Week Essentials",
        budget: 2300,
        completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        items: [
          {
            id: createId("item"),
            name: "Rice",
            quantity: 2,
            price: 120,
            category: "Pantry",
            purchased: true,
            createdAt: now,
          },
          {
            id: createId("item"),
            name: "Milk",
            quantity: 3,
            price: 95,
            category: "Dairy",
            purchased: true,
            createdAt: now,
          },
        ],
      },
    ],
    lists: [
      {
        id: "list-weekly",
        name: "Weekly Grocery",
        budget: 2500,
        createdAt: now,
        items: [
          {
            id: createId("item"),
            name: "Eggs",
            quantity: 2,
            price: 180,
            category: "Dairy",
            purchased: false,
            createdAt: now,
          },
          {
            id: createId("item"),
            name: "Bananas",
            quantity: 1,
            price: 95,
            category: "Produce",
            purchased: true,
            createdAt: now,
          },
        ],
      },
      {
        id: "list-party",
        name: "Party Prep",
        budget: 4000,
        createdAt: now,
        items: [],
      },
    ],
  };
}

function loadState(): AppState {
  if (typeof window === "undefined") {
    return createStarterState();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return createStarterState();
  }

  try {
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.lists?.length) {
      return createStarterState();
    }

    return parsed;
  } catch {
    return createStarterState();
  }
}

function currency(value: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(value);
}

function getSpent(list: GroceryList) {
  return list.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getMostPurchasedName(history: HistoryList[], lists: GroceryList[]) {
  const tally = new Map<string, number>();
  [...history.flatMap((list) => list.items), ...lists.flatMap((list) => list.items)].forEach(
    (item) => {
      tally.set(item.name, (tally.get(item.name) ?? 0) + item.quantity);
    },
  );

  return [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No data yet";
}

function getMostExpensiveCategory(history: HistoryList[], lists: GroceryList[]) {
  const tally = new Map<Category, number>();
  [...history.flatMap((list) => list.items), ...lists.flatMap((list) => list.items)].forEach(
    (item) => {
      tally.set(item.category, (tally.get(item.category) ?? 0) + item.price * item.quantity);
    },
  );

  return [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Other";
}

function buildDefaultDraft(): ItemDraft {
  return {
    name: "",
    quantity: "1",
    price: "",
    category: "Produce",
    purchased: false,
    barcode: "",
  };
}

function BarcodeScanner({
  open,
  onClose,
  onDetected,
}: {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
}) {
  const scannerRef = useRef<HTMLDivElement | null>(null);
  const qrCodeRef = useRef<unknown>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function startScanner() {
      if (!open || !scannerRef.current) {
        return;
      }

      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        const scanner = new Html5Qrcode("barcode-reader");
        qrCodeRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 140 } },
          (decodedText) => {
            if (!active) {
              return;
            }

            onDetected(decodedText);
            void scanner.stop().catch(() => undefined);
          },
          () => undefined,
        );
      } catch (scannerError) {
        const message =
          scannerError instanceof Error
            ? scannerError.message
            : "Camera access was not available.";
        setError(message);
      }
    }

    void startScanner();

    return () => {
      active = false;
      const scanner = qrCodeRef.current as
        | { stop: () => Promise<void>; clear: () => void }
        | null;

      if (scanner) {
        void scanner.stop().catch(() => undefined).finally(() => {
          scanner.clear();
        });
      }
    };
  }, [open, onDetected]);

  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Barcode scanner">
      <div className="modal-card">
        <div className="section-header">
          <div>
            <h3>Barcode Scanner</h3>
            <p>Scan a product, then confirm its item details and price manually.</p>
          </div>
          <button className="ghost-button" onClick={onClose}>
            Close
          </button>
        </div>
        <div id="barcode-reader" ref={scannerRef} className="scanner-box" />
        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [newListName, setNewListName] = useState("");
  const [newListBudget, setNewListBudget] = useState("");
  const [draft, setDraft] = useState<ItemDraft>(buildDefaultDraft);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<"All" | Category>("All");
  const [sortBy, setSortBy] = useState<SortKey>("name");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [message, setMessage] = useState("Ready.");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const activeList =
    state.lists.find((list) => list.id === state.activeListId) ?? state.lists[0];

  useEffect(() => {
    if (!activeList && state.lists.length) {
      setState((current) => ({ ...current, activeListId: current.lists[0].id }));
    }
  }, [activeList, state.lists]);

  const visibleItems = useMemo(() => {
    if (!activeList) {
      return [];
    }

    const filtered = activeList.items.filter((item) =>
      filterCategory === "All" ? true : item.category === filterCategory,
    );

    return filtered.sort((left, right) => {
      if (sortBy === "price") {
        return right.price * right.quantity - left.price * left.quantity;
      }

      if (sortBy === "purchased") {
        return Number(right.purchased) - Number(left.purchased);
      }

      return left.name.localeCompare(right.name);
    });
  }, [activeList, filterCategory, sortBy]);

  const activeSpent = activeList ? getSpent(activeList) : 0;
  const remainingBudget = activeList ? activeList.budget - activeSpent : 0;
  const weeklySpend = state.history
    .filter((list) =>
      isWithinInterval(new Date(list.completedAt), {
        start: startOfWeek(new Date(), { weekStartsOn: 1 }),
        end: new Date(),
      }),
    )
    .reduce((sum, list) => sum + getSpent(list), 0);
  const monthlySpend = state.history
    .filter((list) =>
      isWithinInterval(new Date(list.completedAt), {
        start: startOfMonth(new Date()),
        end: new Date(),
      }),
    )
    .reduce((sum, list) => sum + getSpent(list), 0);

  const categoryData = useMemo(() => {
    const map = new Map<Category, number>();
    const items = [...state.history.flatMap((list) => list.items), ...state.lists.flatMap((list) => list.items)];

    items.forEach((item) => {
      map.set(item.category, (map.get(item.category) ?? 0) + item.price * item.quantity);
    });

    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [state.history, state.lists]);

  const historyChartData = state.history
    .slice(-6)
    .map((list) => ({ name: list.name.slice(0, 10), total: getSpent(list) }));

  function updateActiveList(updater: (list: GroceryList) => GroceryList) {
    if (!activeList) {
      return;
    }

    setState((current) => ({
      ...current,
      lists: current.lists.map((list) =>
        list.id === current.activeListId ? updater(list) : list,
      ),
    }));
  }

  function resetDraft() {
    setDraft(buildDefaultDraft());
    setEditingItemId(null);
  }

  function saveItem() {
    if (!activeList || !draft.name.trim()) {
      setMessage("Enter an item name before saving.");
      return;
    }

    const item: GroceryItem = {
      id: editingItemId ?? createId("item"),
      name: draft.name.trim(),
      quantity: Math.max(1, Number(draft.quantity) || 1),
      price: Math.max(0, Number(draft.price) || 0),
      category: draft.category,
      purchased: draft.purchased,
      barcode: draft.barcode.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    updateActiveList((list) => ({
      ...list,
      items: editingItemId
        ? list.items.map((currentItem) =>
            currentItem.id === editingItemId ? item : currentItem,
          )
        : [item, ...list.items],
    }));
    setMessage(editingItemId ? "Item updated." : "Item added.");
    resetDraft();
  }

  function startEdit(item: GroceryItem) {
    setEditingItemId(item.id);
    setDraft({
      name: item.name,
      quantity: String(item.quantity),
      price: String(item.price),
      category: item.category,
      purchased: item.purchased,
      barcode: item.barcode ?? "",
    });
  }

  function removeItem(itemId: string) {
    updateActiveList((list) => ({
      ...list,
      items: list.items.filter((item) => item.id !== itemId),
    }));
    if (editingItemId === itemId) {
      resetDraft();
    }
  }

  function togglePurchased(itemId: string) {
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) =>
        item.id === itemId ? { ...item, purchased: !item.purchased } : item,
      ),
    }));
  }

  function createList() {
    const trimmedName = newListName.trim();
    if (!trimmedName) {
      setMessage("Name the new list first.");
      return;
    }

    const list: GroceryList = {
      id: createId("list"),
      name: trimmedName,
      budget: Math.max(0, Number(newListBudget) || 0),
      items: [],
      createdAt: new Date().toISOString(),
    };

    setState((current) => ({
      ...current,
      activeListId: list.id,
      lists: [...current.lists, list],
    }));
    setNewListName("");
    setNewListBudget("");
    setMessage("New list created.");
  }

  function completeActiveList() {
    if (!activeList) {
      return;
    }

    const archived: HistoryList = {
      ...activeList,
      completedAt: new Date().toISOString(),
    };

    setState((current) => {
      const remainingLists = current.lists.filter((list) => list.id !== activeList.id);
      const replacement =
        remainingLists[0]?.id ??
        (() => {
          const freshId = createId("list");
          remainingLists.push({
            id: freshId,
            name: "New Grocery List",
            budget: 2000,
            items: [],
            createdAt: new Date().toISOString(),
          });
          return freshId;
        })();

      return {
        activeListId: replacement,
        history: [archived, ...current.history],
        lists: remainingLists,
      };
    });
    resetDraft();
    setMessage("List saved to history.");
  }

  function duplicateHistoryList(historyList: HistoryList) {
    const duplicated: GroceryList = {
      ...historyList,
      id: createId("list"),
      createdAt: new Date().toISOString(),
      items: historyList.items.map((item) => ({
        ...item,
        id: createId("item"),
        purchased: false,
      })),
    };

    setState((current) => ({
      ...current,
      activeListId: duplicated.id,
      lists: [duplicated, ...current.lists],
    }));
    setMessage("History list duplicated.");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "grocery-budget-tracker-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Backup exported.");
  }

  function importData(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (!parsed.lists || !parsed.activeListId || !parsed.history) {
          throw new Error("Invalid backup format.");
        }

        setState(parsed);
        setMessage("Backup imported.");
      } catch {
        setMessage("Import failed. Use a valid backup JSON file.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  const budgetProgress = activeList
    ? Math.min(100, (activeSpent / Math.max(activeList.budget, 1)) * 100)
    : 0;

  return (
    <div className="app-shell">
      <BarcodeScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(code) => {
          setDraft((current) => ({
            ...current,
            barcode: code,
            name: current.name || `Scanned Item ${code.slice(-4)}`,
          }));
          setScannerOpen(false);
          setMessage("Barcode detected. Enter the price and save the item.");
        }}
      />

      <aside className="sidebar">
        <div className="hero-card">
          <div className="hero-topline">
            <span className="eyebrow">Offline Grocery Planner</span>
            <span className="hero-chip">Local-first</span>
          </div>
          <h1>Plan smarter grocery runs across web and mobile.</h1>
          <p>
            Manage multiple lists, keep budgets visible, save history, and scan
            barcodes before entering the final price.
          </p>
          <div className="hero-stats">
            <div>
              <span>Active Lists</span>
              <strong>{state.lists.length}</strong>
            </div>
            <div>
              <span>History</span>
              <strong>{state.history.length}</strong>
            </div>
            <div>
              <span>Current Budget</span>
              <strong>{activeList ? currency(activeList.budget) : currency(0)}</strong>
            </div>
          </div>
        </div>

        <section className="panel">
          <div className="section-header">
            <div>
              <h2>Lists</h2>
              <p>Create separate lists for weekly runs, events, and emergencies.</p>
            </div>
          </div>
          <div className="stack list-stack">
            {state.lists.map((list) => {
              const spent = getSpent(list);
              const overBudget = spent > list.budget;
              return (
                <button
                  key={list.id}
                  className={`list-card ${list.id === state.activeListId ? "is-active" : ""}`}
                  onClick={() => setState((current) => ({ ...current, activeListId: list.id }))}
                >
                  <div>
                    <strong>{list.name}</strong>
                    <span>{list.items.length} items</span>
                  </div>
                  <div className="list-card-meta">
                    <strong>{currency(spent)}</strong>
                    <span className={overBudget ? "danger-text" : ""}>
                      {overBudget ? "Over budget" : `${currency(list.budget - spent)} left`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="grid-two compact">
            <label>
              List Name
              <input
                value={newListName}
                onChange={(event) => setNewListName(event.target.value)}
                placeholder="Emergency restock"
              />
            </label>
            <label>
              Budget
              <input
                type="number"
                min="0"
                value={newListBudget}
                onChange={(event) => setNewListBudget(event.target.value)}
                placeholder="2000"
              />
            </label>
          </div>
          <button className="primary-button" onClick={createList}>
            Create List
          </button>
        </section>

        <section className="panel">
          <div className="section-header">
            <div>
              <h2>Data</h2>
              <p>Back up everything locally and restore from JSON any time.</p>
            </div>
          </div>
          <div className="button-row">
            <button className="secondary-button" onClick={exportData}>
              Export JSON
            </button>
            <button
              className="secondary-button"
              onClick={() => fileInputRef.current?.click()}
            >
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              hidden
              type="file"
              accept="application/json"
              onChange={importData}
            />
          </div>
          <p className="status-line" aria-live="polite">{message}</p>
        </section>
      </aside>

      <main className="main-content">
        <section className="panel panel-highlight">
          <div className="section-header">
            <div>
              <h2>{activeList?.name ?? "No active list"}</h2>
              <p>
                {activeList
                  ? `Created ${format(new Date(activeList.createdAt), "MMM d, yyyy")}`
                  : "Create a list to get started."}
              </p>
            </div>
            <button className="secondary-button" onClick={completeActiveList} disabled={!activeList}>
              Save to History
            </button>
          </div>

          <div className="headline-strip">
            <div className="headline-chip">
              <span>Budget</span>
              <strong>{activeList ? currency(activeList.budget) : currency(0)}</strong>
            </div>
            <div className="headline-chip">
              <span>Progress</span>
              <strong>{Math.round(budgetProgress)}%</strong>
            </div>
            <div className="headline-chip">
              <span>Status</span>
              <strong className={remainingBudget < 0 ? "danger-text" : "success-text"}>
                {remainingBudget < 0 ? "Over budget" : "Within limit"}
              </strong>
            </div>
          </div>

          <div className="stats-grid">
            <article className="metric-card">
              <span>Total Spent</span>
              <strong>{currency(activeSpent)}</strong>
            </article>
            <article className="metric-card">
              <span>Remaining Budget</span>
              <strong className={remainingBudget < 0 ? "danger-text" : ""}>
                {currency(remainingBudget)}
              </strong>
            </article>
            <article className="metric-card">
              <span>Items</span>
              <strong>{activeList?.items.length ?? 0}</strong>
            </article>
            <article className="metric-card">
              <span>Status</span>
              <strong className={remainingBudget < 0 ? "danger-text" : "success-text"}>
                {remainingBudget < 0 ? "Over budget" : "On track"}
              </strong>
            </article>
          </div>

          <div className="budget-bar">
            <div
              className={`budget-fill ${remainingBudget < 0 ? "is-over" : ""}`}
              style={{
                width: `${budgetProgress}%`,
              }}
            />
          </div>
        </section>

        <section className="panel">
          <div className="section-header">
            <div>
              <h2>{editingItemId ? "Edit Item" : "Add Item"}</h2>
              <p>Add regular items or scan a barcode first and enter the price after.</p>
            </div>
            <button className="secondary-button" onClick={() => setScannerOpen(true)}>
              Scan Barcode
            </button>
          </div>

          <div className="grid-four form-grid">
            <label>
              Name
              <input
                value={draft.name}
                onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                placeholder="Tomatoes"
              />
            </label>
            <label>
              Quantity
              <input
                type="number"
                min="1"
                value={draft.quantity}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, quantity: event.target.value }))
                }
                placeholder="1"
              />
            </label>
            <label>
              Price
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.price}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, price: event.target.value }))
                }
                placeholder="0.00"
              />
            </label>
            <label>
              Category
              <select
                value={draft.category}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    category: event.target.value as Category,
                  }))
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid-two compact form-subgrid">
            <label>
              Barcode
              <input
                value={draft.barcode}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, barcode: event.target.value }))
                }
                placeholder="Optional barcode"
              />
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={draft.purchased}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, purchased: event.target.checked }))
                }
              />
              Purchased
            </label>
          </div>

          <div className="button-row">
            <button className="primary-button" onClick={saveItem}>
              {editingItemId ? "Update Item" : "Save Item"}
            </button>
            <button className="ghost-button" onClick={resetDraft}>
              Clear
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="section-header">
            <div>
              <h2>Items</h2>
              <p>Filter by category and sort by name, price, or purchase state.</p>
            </div>
          </div>

          <div className="toolbar">
            <label>
              Filter
              <select
                value={filterCategory}
                onChange={(event) =>
                  setFilterCategory(event.target.value as "All" | Category)
                }
              >
                <option value="All">All</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sort
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortKey)}
              >
                <option value="name">Name</option>
                <option value="price">Price</option>
                <option value="purchased">Purchased</option>
              </select>
            </label>
          </div>

          <div className="item-list">
            {visibleItems.map((item) => (
              <article key={item.id} className={`item-card ${item.purchased ? "is-purchased" : ""}`}>
                <div className="item-main">
                  <div className="item-title-row">
                    <h3>{item.name}</h3>
                    <span className="badge">{item.category}</span>
                  </div>
                  <p className="item-summary">
                    Qty {item.quantity} · {currency(item.price)} each · Total{" "}
                    {currency(item.quantity * item.price)}
                  </p>
                  {item.barcode ? <p className="muted">Barcode: {item.barcode}</p> : null}
                </div>
                <div className="button-row">
                  <button className="ghost-button" onClick={() => togglePurchased(item.id)}>
                    {item.purchased ? "Unmark" : "Purchased"}
                  </button>
                  <button className="ghost-button" onClick={() => startEdit(item)}>
                    Edit
                  </button>
                  <button className="ghost-button danger-text" onClick={() => removeItem(item.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
            {!visibleItems.length ? (
              <div className="empty-state">
                <p>No items match the current filter.</p>
              </div>
            ) : null}
          </div>
        </section>

        <Suspense
          fallback={
            <section className="panel">
              <div className="section-header">
                <div>
                  <h2>Analytics</h2>
                  <p>Loading charts.</p>
                </div>
              </div>
            </section>
          }
        >
          <AnalyticsPanel
            colors={COLORS}
            categoryData={categoryData}
            historyChartData={historyChartData}
            monthlySpend={currency(monthlySpend)}
            mostExpensiveCategory={getMostExpensiveCategory(state.history, state.lists)}
            mostPurchasedName={getMostPurchasedName(state.history, state.lists)}
            weeklySpend={currency(weeklySpend)}
          />
        </Suspense>

        <section className="panel">
          <div className="section-header">
            <div>
              <h2>History</h2>
              <p>Review previous grocery lists and duplicate them for reuse.</p>
            </div>
          </div>
          <div className="history-list">
            {state.history.map((list) => (
              <article key={list.id} className="history-card">
                <div>
                  <strong>{list.name}</strong>
                  <p>
                    Completed {format(new Date(list.completedAt), "MMM d, yyyy")} ·{" "}
                    {currency(getSpent(list))}
                  </p>
                </div>
                <button className="secondary-button" onClick={() => duplicateHistoryList(list)}>
                  Duplicate
                </button>
              </article>
            ))}
            {!state.history.length ? <p className="muted">No completed lists yet.</p> : null}
          </div>
        </section>
      </main>

      <footer className="site-credit">
        Built by{" "}
        <a href="https://charlespuraportfolio.vercel.app" target="_blank" rel="noopener">Charles Pura</a> ·{" "}
        <a href="https://github.com/charlespura" target="_blank" rel="noopener">GitHub</a>
      </footer>
    </div>
  );
}
