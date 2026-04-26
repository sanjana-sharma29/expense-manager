import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/Card";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

export default function AddTransaction() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState("expense");
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    date: new Date().toISOString().split('T')[0],
    description: "",
  });

  const categories = {
    expense: ["Food", "Housing", "Transport", "Entertainment", "Utilities", "Other"],
    income: ["Salary", "Freelance", "Investments", "Gift", "Other"]
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        type
      };

      console.log("[add-transaction] payload:", payload);

      const response = await api.post("/transaction/add", payload);
      
      if (response.data.success) {
        navigate("/transactions");
      } else {
        setError(response.data.message || "Failed to add transaction");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add Transaction</h1>
          <p className="text-gray-500 dark:text-gray-400">Record a new income or expense.</p>
        </div>
      </div>

      <Card>
        {error && (
          <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-400 p-3 mx-6 mt-6 rounded-md text-sm border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}
        <CardHeader>
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 w-full max-w-sm mx-auto mb-4">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                type === 'expense' 
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-red-600 dark:text-red-400' 
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              onClick={() => { setType('expense'); setFormData({ ...formData, category: '' }); }}
            >
              Expense
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                type === 'income' 
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-emerald-600 dark:text-emerald-400' 
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              onClick={() => { setType('income'); setFormData({ ...formData, category: '' }); }}
            >
              Income
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount ($)</label>
              <Input 
                type="number" 
                name="amount"
                step="0.01"
                min="0"
                placeholder="0.00" 
                required 
                value={formData.amount}
                onChange={handleChange}
                className="text-lg"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select 
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:ring-offset-gray-950"
                >
                  <option value="" disabled>Select a category</option>
                  {categories[type].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Input 
                  type="date" 
                  name="date"
                  required 
                  value={formData.date}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input 
                type="text" 
                name="description"
                placeholder="e.g. Weekly Groceries" 
                required 
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="pt-4">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save {type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
