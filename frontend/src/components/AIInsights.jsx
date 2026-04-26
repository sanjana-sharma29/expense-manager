import { useState, useEffect } from "react";
import { BrainCircuit, Sparkles, AlertTriangle, TrendingUp, TrendingDown, RefreshCw, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/Card";
import { Button } from "./ui/Button";
import { api } from "../lib/api";

const dummyInsights = [
  {
    type: "alert",
    title: "High Food Expenses",
    description: "You've spent $800 on food this month, which is 25% higher than your average. Consider cooking more meals at home.",
    icon: AlertTriangle,
    color: "text-amber-500",
    bgColor: "bg-amber-100 dark:bg-amber-900/30"
  },
  {
    type: "positive",
    title: "Great Savings Rate",
    description: "You've saved 38% of your income this month. Keep it up to reach your emergency fund goal faster!",
    icon: TrendingUp,
    color: "text-emerald-500",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30"
  },
  {
    type: "suggestion",
    title: "Subscription Optimization",
    description: "We noticed 4 active streaming subscriptions. Canceling one could save you $180 annually.",
    icon: Sparkles,
    color: "text-blue-500",
    bgColor: "bg-blue-100 dark:bg-blue-900/30"
  }
];

export default function AIInsights() {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(dummyInsights);
  const [error, setError] = useState("");

  const generateInsights = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/ai/insights");
      if (response.data.success && response.data.data) {
        setInsights(response.data.data);
      } else {
        setError(response.data.message || "Failed to fetch insights");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate AI insights. Make sure backend is running and OpenAI key is set.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Optionally fetch on mount
    generateInsights();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Insights</h1>
          <p className="text-gray-500 dark:text-gray-400">Personalized financial advice powered by AI.</p>
        </div>
        <Button onClick={generateInsights} disabled={loading} className="gap-2">
          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
          Generate New Insights
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/50">
          <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {insights.map((insight, index) => {
          const IconComponent = typeof insight.icon === 'string' 
            ? { AlertTriangle, TrendingUp, Sparkles }[insight.icon] || Sparkles 
            : insight.icon;
            
          return (
            <Card key={index} className="overflow-hidden relative">
              <div className={`absolute top-0 left-0 w-1 h-full ${
                insight.type === 'alert' ? 'bg-amber-500' : 
                insight.type === 'positive' ? 'bg-emerald-500' : 'bg-blue-500'
              }`} />
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${insight.bgColor}`}>
                    <IconComponent className={`h-5 w-5 ${insight.color}`} />
                  </div>
                  <CardTitle className="text-lg">{insight.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm">
                  {insight.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-blue-900/20 border-indigo-100 dark:border-indigo-900/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <CardTitle className="text-indigo-900 dark:text-indigo-300">Financial Summary Chat</CardTitle>
          </div>
          <CardDescription className="text-indigo-700/70 dark:text-indigo-300/70">
            Ask me anything about your spending habits.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 h-[300px] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 p-2">
              <div className="flex gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                  <BrainCircuit className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-3 text-sm text-gray-800 dark:text-gray-200">
                  Hi! I'm your FinAI assistant. How can I help you analyze your expenses today?
                </div>
              </div>
            </div>
            <div className="mt-auto relative mt-4">
              <input 
                type="text" 
                placeholder="Ask about your spending..." 
                className="w-full rounded-full border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-950 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-12"
              />
              <button className="absolute right-2 top-2 p-1.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700">
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
