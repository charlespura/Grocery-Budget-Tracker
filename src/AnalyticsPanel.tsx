import {
  BarChart,
  Bar,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = {
  colors: string[];
  categoryData: { name: string; value: number }[];
  historyChartData: { name: string; total: number }[];
  monthlySpend: string;
  mostExpensiveCategory: string;
  mostPurchasedName: string;
  weeklySpend: string;
};

export default function AnalyticsPanel({
  colors,
  categoryData,
  historyChartData,
  monthlySpend,
  mostExpensiveCategory,
  mostPurchasedName,
  weeklySpend,
}: Props) {
  return (
    <section className="analytics-grid">
      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Analytics</h2>
            <p>Quick spending insights from current and completed lists.</p>
          </div>
        </div>
        <div className="stats-grid">
          <article className="metric-card">
            <span>Weekly Spend</span>
            <strong>{weeklySpend}</strong>
          </article>
          <article className="metric-card">
            <span>Monthly Spend</span>
            <strong>{monthlySpend}</strong>
          </article>
          <article className="metric-card">
            <span>Top Category</span>
            <strong>{mostExpensiveCategory}</strong>
          </article>
          <article className="metric-card">
            <span>Most Purchased</span>
            <strong>{mostPurchasedName}</strong>
          </article>
        </div>

        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={historyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d7e2dc" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#0f766e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Category Share</h2>
            <p>See where the spending concentration is happening.</p>
          </div>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={90}>
                {categoryData.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </section>
  );
}
