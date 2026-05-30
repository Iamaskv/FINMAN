import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Doughnut } from "react-chartjs-2";

function SummaryCard({ title, content }) {
  return (
    <div className="bg-white w-full h-18 md:h-36 flex flex-col rounded-lg p-3 md:p-8 hover:shadow-lg hover:bg-gray-100 hover:ring-1 ring-black/10 hover:scale-105 transition-all hover:z-[10]">
      <h1 className="text-sm md:text-md text-gray-500 uppercase">{title}</h1>
      <p className="text-2xl md:text-5xl text-gray-700 font-semibold">
        {content}
      </p>
    </div>
  );
}

function Summary() {
  const transactions = useSelector((state) => state.transactions.value);

  const total = useMemo(
    () =>
      transactions.reduce(
        (acc, t) => acc + t.amount * (t.isDeposit ? 1 : -1),
        0,
      ),
    [transactions],
  );

  const income = useMemo(
    () =>
      transactions.reduce(
        (acc, t) => acc + t.amount * (t.isDeposit ? 1 : 0),
        0,
      ),
    [transactions],
  );

  const expense = useMemo(
    () =>
      transactions.reduce(
        (acc, t) => acc + t.amount * (t.isDeposit ? 0 : 1),
        0,
      ),
    [transactions],
  );

  const formatINR = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="w-full flex justify-around gap-1 px-1 pt-1">
      <SummaryCard title="Total" content={formatINR(total)} />
      <SummaryCard title="Income" content={formatINR(income)} />
      <SummaryCard title="Expense" content={formatINR(expense)} />
    </div>
  );
}

const COLORS = [
  "#7F77DD",
  "#1D9E75",
  "#D85A30",
  "#D4537E",
  "#378ADD",
  "#639922",
  "#BA7517",
  "#E24B4A",
  "#534AB7",
  "#0F6E56",
];

const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Shopping",
  "Bills & Utilities",
  "Transport",
  "Health & Medical",
  "Rent",
  "Education",
  "Entertainment",
  "Travel",
  "Insurance",
  "Subscriptions",
  "Gifts & Donations",
];

function SpendingBreakdown({ transactions }) {
  const { labels, data, total } = useMemo(() => {
    const map = {};

    transactions.forEach((t) => {
      if (t.isDeposit) return;
      const cat = t.category || "Other";
      map[cat] = (map[cat] || 0) + Number(t.amount);
    });

    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return {
      labels: sorted.map(([k]) => k),
      data: sorted.map(([, v]) => v),
      total: sorted.reduce((acc, [, v]) => acc + v, 0),
    };
  }, [transactions]);

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: COLORS,
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return ` ₹${ctx.parsed.toLocaleString("en-IN")} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <Doughnut data={chartData} options={options} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <span style={{ fontSize: 12, color: "#888" }}>Total</span>
        <span style={{ fontSize: 16, fontWeight: 500 }}>
          ₹{total.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Bar } from "react-chartjs-2";
import { useDispatch } from "react-redux";
import {
  add as addTransaction,
  remove as removeTransaction,
  replace as replaceTransaction,
} from "../features/transactions-slice";
import Button from "../components/button";

import {
  UtensilsCrossed,
  ShoppingBag,
  Zap,
  Car,
  Briefcase,
  HeartPulse,
  Home,
  GraduationCap,
  Tv,
  Plane,
  Laptop,
  TrendingUp,
  Shield,
  PlayCircle,
  Gift,
  Tag,
  Edit,
  Trash,
} from "lucide-react";

function formatTime(date) {
  const now = new Date();
  const past = new Date(date);
  const seconds = Math.floor((now - past) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  const isSameYear = now.getFullYear() === past.getFullYear();

  if (seconds < 60) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;

  return past.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: isSameYear ? undefined : "numeric",
  });
}

const categoryIcons = {
  "Food & Dining": UtensilsCrossed,
  Shopping: ShoppingBag,
  "Bills & Utilities": Zap,
  Transport: Car,
  Salary: Briefcase,
  "Health & Medical": HeartPulse,
  Rent: Home,
  Education: GraduationCap,
  Entertainment: Tv,
  Travel: Plane,
  "Freelance Income": Laptop,
  Investments: TrendingUp,
  Insurance: Shield,
  Subscriptions: PlayCircle,
  "Gifts & Donations": Gift,
};

function CategoryIcon({ category }) {
  const Icon = categoryIcons[category] ?? Tag;
  return <Icon size={24} />;
}

function TransactionCard({
  index,
  title,
  isDeposit,
  amount,
  date,
  category,
  setEdit,
}) {
  const role = useSelector((state) => state.role.value);
  const dispatch = useDispatch();

  const onTrash = () => {
    dispatch(removeTransaction(index));
  };

  return (
    <div className="group bg-white p-4 rounded-lg flex justify-between transition-all ring-black/10 hover:ring-1 hover:scale-[101%] ">
      <div className="flex items-center gap-4">
        <CategoryIcon category={category} />
        <div>
          <div className="flex gap-3">
            <h1>{title}</h1>
            <p className="py-1 px-2 opacity-0 group-hover:opacity-100 transition-all ring-1 ring-black/20 rounded-full text-xs">
              {category}
            </p>
          </div>
          <p className="text-sm text-gray-500">{formatTime(date)}</p>
        </div>
      </div>
      <div className="flex gap-4 items-center">
        {role === "admin" && (
          <div className="invisible group-hover:visible">
            <button
              className="p-2 ring-1 rounded-lg hover:bg-gray-300 mr-5"
              onClick={() => setEdit(true)}
            >
              <Edit size={24} />
            </button>
            <button
              className="p-2 ring-1 rounded-lg text-red-500 hover:bg-red-300"
              onClick={onTrash}
            >
              <Trash size={24} />
            </button>
          </div>
        )}
        <p className={isDeposit ? "text-green-600" : "text-gray-500"}>
          {isDeposit ? "+" : ""} {amount}
        </p>
      </div>
    </div>
  );
}

function sortTransactions(transactions, sortType) {
  if (sortType === "date") return [...transactions];

  return [...transactions].sort((a, b) => {
    switch (sortType) {
      case "date-rev":
        return new Date(a.date) - new Date(b.date);
      case "name-a-z":
        return a.title.localeCompare(b.title);
      case "name-z-a":
        return b.title.localeCompare(a.title);
      case "amount-asc":
        return Number(a.amount) - Number(b.amount);
      case "amount-dsc":
        return Number(b.amount) - Number(a.amount);
      default:
        return 0;
    }
  });
}

function Transactions({ setEdit }) {
  const transactions = useSelector((state) => state.transactions.value);
  const sortType = useSelector((state) => state.transactions.sort);

  return (
    <div className="w-full flex flex-col px-1 gap-1">
      {sortTransactions(transactions, sortType).map((t, i) => (
        <TransactionCard key={i} index={i} {...t} setEdit={() => setEdit(i)} />
      ))}
    </div>
  );
}

function TransactionSummary() {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const transactions = useSelector((state) => state.transactions.value);

  const data = useMemo(() => {
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - i));
      return date;
    });

    const labels = last7Days.map((d) => dayLabels[d.getDay()]);

    const incomes = last7Days.map((day) => {
      const next = new Date(day);
      next.setDate(day.getDate() + 1);
      return transactions
        .filter((t) => {
          if (!t.date || !t.isDeposit) return false;
          const tDate = new Date(t.date);
          return tDate >= day && tDate < next;
        })
        .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const expenses = last7Days.map((day) => {
      const next = new Date(day);
      next.setDate(day.getDate() + 1);
      return transactions
        .filter((t) => {
          if (!t.date || t.isDeposit) return false;
          const tDate = new Date(t.date);
          return tDate >= day && tDate < next;
        })
        .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    return {
      labels,
      datasets: [
        {
          label: "Income",
          data: incomes,
          backgroundColor: "orange",
          barThickness: 40,
        },
        {
          label: "Expense",
          data: expenses,
          backgroundColor: "grey",
          barThickness: 40,
        },
      ],
    };
  }, [transactions]);

  const formatINR = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="flex flex-col items-center w-[80%]">
      <div className="flex gap-4">
        <h1
          className={`text-3xl text-orange-400 font-semibold ${selectedAmount === null ? "opacity-0" : "opacity-full"}`}
        >
          {selectedAmount === null ? "NULL" : formatINR(selectedAmount[0])}
        </h1>
        <p
          className={`text-3xl text-gray-300 ${selectedAmount === null ? "opacity-0" : "opacity-full"}`}
        >
          {selectedAmount === null ? "NULL" : "/"}
        </p>
        <h1
          className={`text-3xl text-black font-semibold ${selectedAmount === null ? "opacity-0" : "opacity-full"}`}
        >
          {selectedAmount === null ? "NULL" : formatINR(selectedAmount[1])}
        </h1>
      </div>

      <p
        className={`text-gray-500 mb-5 ${selectedDate === null ? "opacity-0" : "opacity-full"}`}
      >
        {selectedDate === null ? "NULL" : selectedDate}
      </p>
      <Bar
        className="max-h-[15vh] max-w-[50%] mb-5"
        data={data}
        options={{
          onHover: (e, elements) => {
            if (elements.length > 0) {
              const index = elements[0].index;

              const income = data.datasets[0].data[index];
              const expense = data.datasets[1].data[index];
              setSelectedAmount([income, expense]);

              const today = new Date();
              today.setDate(today.getDate() - (6 - index));
              setSelectedDate(
                today.toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                }),
              );
            } else {
              setSelectedAmount(null);
              setSelectedDate(null);
            }
          },
          responsive: true,
          elements: {
            bar: {
              backgroundColor: "orange",
            },
          },
          scales: {
            x: {
              stacked: true,
              grid: { display: false },
            },
            y: {
              stacked: true,
              border: { display: false },
              ticks: { count: 3 },
            },
          },
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false },
          },
        }}
      />
    </div>
  );
}

function jsonToCsv(data) {
  if (!data.length) return "";

  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => (h === "date" ? new Date(row[h]) : row[h])).join(","),
  );

  return headers.join(",") + "\n" + rows.join("\n");
}

function exportData(data) {
  const csv = jsonToCsv(data);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "test.csv"; // TODO: set csv name
  link.click();

  URL.revokeObjectURL(url);
}

function AddTransactionForm({ existing, disable }) {
  const transactions = useSelector((state) => state.transactions.value);
  const existingTransition = transactions[existing];

  const isDepToDepCategory = (isDeposit) => {
    return isDeposit ? "deposit" : "withdraw";
  };

  const dispatch = useDispatch();
  const [checked, setChecked] = useState(
    existingTransition
      ? isDepToDepCategory(existingTransition.isDeposit)
      : "deposit",
  );

  const submit = (e) => {
    e.preventDefault();

    const form = new FormData(e.target);
    const json = Object.fromEntries(form.entries());

    const tobj = {
      title: json.vendor,
      isDeposit: json.type === "deposit",
      amount: Number(json.amount),
      date: json.date,
      category: json.category,
    };

    if (existing)
      dispatch(replaceTransaction({ index: existing, value: tobj }));
    else dispatch(addTransaction(tobj));

    disable();
  };

  return (
    <div className="fixed z-[500] w-screen h-screen top-0 left-0 bg-black/70 overflow-hidden flex items-center justify-center">
      <div className=" bg-gray-200 rounded-lg ring-1 ring-black/10 shadow-xl w-[30vw] h-[60vh] flex flex-col items-center">
        <div className="flex gap-2 p-4 items-center">
          <h1 className="text-3xl font-bold">
            {existing ? "Edit" : "New"} Transaction
          </h1>
          <p className="bg-orange-500 rounded-xl h-min px-2 py-1 text-xs">
            ADMIN
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4 w-[80%]">
          <label htmlFor="vendor">Vendor:</label>
          <input
            type="text"
            id="vendor"
            name="vendor"
            defaultValue={existingTransition ? existingTransition.title : ""}
            className="border-b-1"
          />

          <label htmlFor="date">Date:</label>
          <input
            type="date"
            id="date"
            name="date"
            className="border-b-1"
            defaultValue={existingTransition ? existingTransition.date : ""}
          />

          <label htmlFor="amount">Amount:</label>
          <input
            type="number"
            id="amount"
            name="amount"
            defaultValue={existingTransition ? existingTransition.amount : 0}
            className="border-b-1"
          />

          <label htmlFor="category">Category:</label>
          <select
            type="select"
            id="category"
            name="category"
            defaultValue={
              existingTransition ? existingTransition.category : "Other"
            }
          >
            {EXPENSE_CATEGORIES.map((e) => (
              <option value={e}>{e}</option>
            ))}
            <option value="Other">Other</option>
          </select>

          <fieldset
            className="flex"
            value={
              existingTransition
                ? isDepToDepCategory(existingTransition.isDeposit)
                : "deposit"
            }
            onChange={(e) => setChecked(e.target.value)}
          >
            <div
              className={`${checked === "deposit" ? "bg-orange-400" : "bg-gray-300"} border-r border-black/10 p-2 rounded-l-xl`}
            >
              <input
                type="radio"
                id="deposit"
                name="type"
                value="deposit"
                className="appearance-none"
                checked={checked === "deposit"}
              />
              <label htmlFor="deposit">Deposit</label>
            </div>

            <div
              className={`${checked === "withdraw" ? "bg-orange-400" : "bg-gray-300"} p-2 rounded-r-xl`}
            >
              <input
                type="radio"
                id="withdraw"
                name="type"
                value="withdraw"
                className="appearance-none"
                checked={checked === "withdraw"}
              />
              <label htmlFor="withdraw">Withdraw</label>
            </div>
          </fieldset>

          <div className="flex gap-4">
            <input type="button" onClick={disable} value="Cancel" />
            <input type="submit" value="Submit" />
          </div>
        </form>
      </div>
    </div>
  );
}

function getInsights(transactions) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const expenses = transactions.filter((t) => !t.isDeposit && t.amount > 0);
  const income = transactions.filter((t) => t.isDeposit && t.amount > 0);

  const thisMonthExpenses = expenses.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const lastMonthExpenses = expenses.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
  });

  const thisMonthIncome = income.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const sum = (arr) => arr.reduce((acc, t) => acc + Number(t.amount), 0);

  const thisMonthTotal = sum(thisMonthExpenses);
  const lastMonthTotal = sum(lastMonthExpenses);
  const thisMonthIncomeTotal = sum(thisMonthIncome);
  const savingsRate =
    thisMonthIncomeTotal > 0
      ? ((thisMonthIncomeTotal - thisMonthTotal) / thisMonthIncomeTotal) * 100
      : null;

  // spending by category
  const categoryMap = {};
  expenses.forEach((t) => {
    const cat = t.category || "Other";
    categoryMap[cat] = (categoryMap[cat] || 0) + Number(t.amount);
  });
  const sortedCategories = Object.entries(categoryMap).sort(
    (a, b) => b[1] - a[1],
  );
  const topCategory = sortedCategories[0];
  const topCategoryPercent = topCategory
    ? ((topCategory[1] / sum(expenses)) * 100).toFixed(1)
    : null;

  // most expensive single transaction
  const biggestExpense = [...expenses].sort((a, b) => b.amount - a.amount)[0];

  // most active spending day of week
  const dayCount = Array(7).fill(0);
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  expenses.forEach((t) => {
    if (t.date) dayCount[new Date(t.date).getDay()]++;
  });
  const busiestDay = dayNames[dayCount.indexOf(Math.max(...dayCount))];

  // monthly comparison insight
  const monthDiff = thisMonthTotal - lastMonthTotal;
  const monthDiffPct =
    lastMonthTotal > 0
      ? Math.abs((monthDiff / lastMonthTotal) * 100).toFixed(1)
      : null;

  // streak — how many consecutive days had no expense (last 30 days)
  let longestStreak = 0,
    currentStreak = 0;
  for (let i = 29; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const hadExpense = expenses.some((t) => {
      const d = new Date(t.date);
      return d >= day && d < next;
    });
    if (!hadExpense) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  const insights = [];

  // 1. top spending category
  if (topCategory) {
    insights.push({
      key: "topCategory",
      title: "Highest spending category",
      value: topCategory[0],
      detail: `₹${Number(topCategory[1]).toLocaleString("en-IN")} — ${topCategoryPercent}% of all expenses`,
    });
  }

  // 2. monthly comparison
  if (lastMonthTotal > 0) {
    insights.push({
      key: "monthlyComparison",
      title: "vs last month",
      value:
        monthDiff > 0
          ? `↑ ${monthDiffPct}% more spent`
          : `↓ ${monthDiffPct}% less spent`,
      detail: `₹${thisMonthTotal.toLocaleString("en-IN")} this month vs ₹${lastMonthTotal.toLocaleString("en-IN")} last month`,
      positive: monthDiff <= 0,
    });
  }

  // 3. savings rate
  if (savingsRate !== null) {
    insights.push({
      key: "savingsRate",
      title: "Savings rate this month",
      value: `${savingsRate.toFixed(1)}%`,
      detail:
        savingsRate >= 20
          ? "Great job — above the recommended 20%"
          : savingsRate >= 0
            ? "Below the recommended 20% savings rate"
            : "Spending exceeds income this month",
      positive: savingsRate >= 20,
    });
  }

  // 4. biggest single expense
  if (biggestExpense) {
    insights.push({
      key: "biggestExpense",
      title: "Largest transaction",
      value: `₹${Number(biggestExpense.amount).toLocaleString("en-IN")}`,
      detail: `${biggestExpense.title}${biggestExpense.category ? ` · ${biggestExpense.category}` : ""}`,
    });
  }

  // 5. busiest spending day
  if (expenses.length > 0) {
    insights.push({
      key: "busiestDay",
      title: "Most active spending day",
      value: busiestDay,
      detail: "Day of the week with the most transactions",
    });
  }

  // 6. no-spend streak
  if (longestStreak > 0) {
    insights.push({
      key: "noSpendStreak",
      title: "Longest no-spend streak",
      value: `${longestStreak} day${longestStreak > 1 ? "s" : ""}`,
      detail: "Consecutive days without any expense in the last 30 days",
      positive: longestStreak >= 3,
    });
  }

  return insights;
}

function Dashboard() {
  const role = useSelector((state) => state.role.value);
  const transactions = useSelector((state) => state.transactions.value);

  const [tab, setTab] = useState("transactions");
  const [tranEdit, setTranEdit] = useState(null);

  const setEditTransaction = (id) => {
    setTranEdit(id);
    setShowTForm(true);
  };

  const [showTForm, setShowTForm] = useState(false);
  return (
    <>
      <Summary />
      <div className="flex gap-4 justify-between p-8">
        <TransactionSummary />
        <SpendingBreakdown transactions={transactions} />
      </div>

      {showTForm && (
        <AddTransactionForm
          existing={tranEdit}
          disable={() => setShowTForm(false)}
        />
      )}
      <div
        className={`flex ${role === "admin" ? "justify-between" : "justify-end"}`}
      >
        {role === "admin" && (
          <Button
            text="Add transaction"
            onClick={() => {
              setTranEdit(null);
              setShowTForm(true);
            }}
          />
        )}

        <div>
          <button
            onClick={() => exportData(transactions)}
            className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded-lg m-3"
          >
            Export
          </button>
          <Button
            text={tab === "insights" ? "Transactions" : "Insights"}
            onClick={() =>
              setTab(tab === "insights" ? "transactions" : "insights")
            }
          />
        </div>
      </div>
      <div className="mb-15">
        {tab === "insights" && (
          <div className="flex flex-col gap-1 px-1">
            {getInsights(transactions).map((i) => (
              <div
                key={i.key}
                className="w-full p-2 hover:ring-1 ring-black/20 rounded-xl bg-white hover:scale-101 transition-all"
              >
                <p className="text-lg font-semibold">{i.title}</p>
                <p>{i.value}</p>
                <p>{i.detail}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "transactions" && (
          <Transactions setEdit={setEditTransaction} />
        )}
      </div>
    </>
  );
}

export default Dashboard;
