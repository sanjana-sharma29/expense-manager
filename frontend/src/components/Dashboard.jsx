import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

const Dashboard = () => {
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get("/transaction/summary");
        if (response.data?.success) {
          const { totalIncome, totalExpense, balance } = response.data.data;
          setSummary({ income: totalIncome, expense: totalExpense, balance });
        }
      } catch (error) {
        console.error("Failed to fetch summary:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <Link
            to="/transactions"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Transactions
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
            <h3 className="text-sm font-medium text-green-600 mb-1">Total Income</h3>
            <p className="text-3xl font-bold text-gray-900">${summary.income}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">
            <h3 className="text-sm font-medium text-red-600 mb-1">Total Expense</h3>
            <p className="text-3xl font-bold text-gray-900">${summary.expense}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100">
            <h3 className="text-sm font-medium text-blue-600 mb-1">Balance</h3>
            <p className="text-3xl font-bold text-gray-900">${summary.balance}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
