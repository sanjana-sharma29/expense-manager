import Income from "../models/incomeModel.js";
import XLSX from "xlsx";
import getDateRange from "../utils/dataFilter.js";


// ➕ ADD INCOME
export const addIncome = async (req, res) => {
  try {
    const { description, amount, category, date } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!description || !amount || !category || !date) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (isNaN(amount)) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a number",
      });
    }

    const newIncome = new Income({
      description,
      amount: Number(amount),
      category,
      date: new Date(date),
      userId,
    });

    await newIncome.save();

    res.status(201).json({
      success: true,
      message: "Income added successfully!",
      data: newIncome,
    });

  } catch (error) {
    console.error("[income:add]", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};


// 📥 GET ALL INCOME
export const getAllIncome = async (req, res) => {
  try {
    const userId = req.userId;

    const incomes = await Income.find({ userId }).sort({ date: -1 });

    res.json({
      success: true,
      data: incomes,
    });

  } catch (error) {
    console.error("[income:get]", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};


// ✏️ UPDATE INCOME
export const updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { description, amount, category, date } = req.body;

    const updated = await Income.findOneAndUpdate(
      { _id: id, userId },
      {
        ...(description && { description }),
        ...(amount && { amount: Number(amount) }),
        ...(category && { category }),
        ...(date && { date: new Date(date) }),
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    res.json({
      success: true,
      message: "Income updated successfully",
      data: updated,
    });

  } catch (error) {
    console.error("[income:update]", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};


// ❌ DELETE INCOME
export const deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const deleted = await Income.findOneAndDelete({ _id: id, userId });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    res.json({
      success: true,
      message: "Income deleted successfully!",
    });

  } catch (error) {
    console.error("[income:delete]", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};


// 📊 DOWNLOAD EXCEL (FIXED)
export const downloadIncome = async (req, res) => {
  try {
    const userId = req.userId;

    const incomes = await Income.find({ userId }).sort({ date: -1 });

    const data = incomes.map((inc) => ({
      Description: inc.description,
      Amount: inc.amount,
      Category: inc.category,
      Date: new Date(inc.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Income");

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=income.xlsx"
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.send(buffer);

  } catch (error) {
    console.error("[income:download]", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};


// 📈 OVERVIEW
export const getIncomeOverview = async (req, res) => {
  try {
    const { range = "monthly" } = req.query;
    const userId = req.userId;

    const { start, end } = getDateRange(range);

    const incomes = await Income.find({
      userId,
      date: { $gte: start, $lte: end },
    });

    const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);
    const averageIncome =
      incomes.length > 0 ? totalIncome / incomes.length : 0;

    res.json({
      success: true,
      data: {
        totalIncome,
        averageIncome,
        count: incomes.length,
        range,
      },
    });

  } catch (error) {
    console.error("[income:overview]", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};