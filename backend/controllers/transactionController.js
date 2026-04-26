import Transaction from "../models/transactionModel.js";

// ➕ ADD TRANSACTION
export const addTransaction = async (req, res) => {
  try {
    const { description, amount, category, date, type } = req.body;
    const userId = req.user?._id;

    if (!description || !amount || !category || !date || !type) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!userId) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }

    const newTransaction = new Transaction({
      description,
      amount: Number(amount),
      category,
      date: new Date(date),
      type,
      userId,
    });

    await newTransaction.save();

    res.json({
      success: true,
      message: "Transaction added successfully!",
      transaction: newTransaction
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error?.message || "Server Error" });
  }
};

// 📥 GET ALL TRANSACTIONS
export const getAllTransactions = async (req, res) => {
  try {
    const userId = req.user?._id;
    const transactions = await Transaction.find({ userId }).sort({ date: -1 });
    res.json({ success: true, data: transactions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error?.message || "Server Error" });
  }
};

// ✏️ UPDATE TRANSACTION
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;
    const { description, amount, category, type, date } = req.body;

    const updated = await Transaction.findOneAndUpdate(
      { _id: id, userId },
      { description, amount: Number(amount), category, type, date: new Date(date) },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found or unauthorized",
      });
    }

    res.json({
      success: true,
      message: "Transaction updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error?.message || "Server Error" });
  }
};

// ❌ DELETE TRANSACTION
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    const deleted = await Transaction.findOneAndDelete({ _id: id, userId });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found or unauthorized",
      });
    }

    res.json({
      success: true,
      message: "Transaction deleted successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error?.message || "Server Error" });
  }
};

// 📈 SUMMARY
export const getSummary = async (req, res) => {
  try {
    const userId = req.user?._id;

    const transactions = await Transaction.find({ userId });

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, cur) => acc + cur.amount, 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, cur) => acc + cur.amount, 0);

    const balance = totalIncome - totalExpense;

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
        transactions
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error?.message || "Server Error" });
  }
};
