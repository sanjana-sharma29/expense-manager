import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Download, Filter, Search, Trash2, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Badge } from "./ui/Badge";
import { getCategoryEmoji } from "../lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.get("/transactions/get");
      if (response.data.success) {
        setTransactions(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    try {
      const response = await api.delete(`/transactions/delete/${id}`);
      if (response.data.success) {
        setTransactions(transactions.filter(t => t._id !== id));
      }
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      alert("Failed to delete transaction");
    }
  };

  const filteredData = transactions.filter((tx) => 
    tx.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Transactions</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage and track your full financial history.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 rounded-xl border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button 
            className="rounded-xl gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md border-0"
            onClick={() => navigate('/add-transaction')}
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border border-gray-100 dark:border-gray-800 shadow-lg bg-white dark:bg-slate-900">
        <CardHeader className="p-6 pb-4">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">History</CardTitle>
            <div className="flex flex-1 sm:max-w-sm gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input 
                  placeholder="Search transactions..." 
                  className="pl-9 rounded-xl border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 focus:bg-white dark:focus:bg-gray-900 transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="icon" className="rounded-xl border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
              </div>
            ) : filteredData.length === 0 ? (
              <div className="text-center p-12 text-gray-500 bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                No transactions found. Try adjusting your search!
              </div>
            ) : (
              filteredData.map((tx) => (
                <motion.div 
                  key={tx._id} 
                  variants={itemVariants}
                  whileHover={{ scale: 1.01, x: 5 }}
                  className="flex items-center justify-between p-4 bg-white dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all hover:shadow-md relative group overflow-hidden"
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${tx.type === 'income' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                  
                  <div className="flex items-center gap-4 pl-2">
                    <div className={`flex items-center justify-center w-12 h-12 rounded-2xl text-2xl shadow-inner ${
                      tx.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'
                    }`}>
                      {getCategoryEmoji(tx.category)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-base md:text-lg">{tx.description}</h4>
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1 gap-2">
                        <span>{new Date(tx.date).toLocaleDateString()}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                        <Badge variant="secondary" className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-normal hover:bg-gray-200 dark:hover:bg-gray-700">
                          {tx.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className={`font-bold text-lg md:text-xl flex items-center justify-end gap-1 ${
                        tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-white'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString()}
                      </div>
                      <div className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md inline-flex items-center gap-1 mt-1 ${
                        tx.type === 'income' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {tx.type === 'income' ? <ArrowDownRight className="w-3 h-3"/> : <ArrowUpRight className="w-3 h-3"/>}
                        {tx.type === 'income' ? 'Received' : 'Sent'}
                      </div>
                    </div>
                    
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="opacity-0 group-hover:opacity-100 h-9 w-9 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-xl transition-all shrink-0"
                      onClick={() => handleDelete(tx._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
