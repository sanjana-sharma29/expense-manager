import IncomeModel from "../models/incomeModel.js";
import XLSX from "xlsx";
import getDateRange from "../utils/dataFilter.js";

// ➕ ADD INCOME
export const addIncome = async (req, res) => {
  try {
    const { description, amount, category, date } = req.body;

    if (!description || !amount || !category || !date) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const newIncome = new Income({
      description,
      amount,
      category,
      date: new Date(date),
    });

    await newIncome.save();

    res.json({
      success: true,
      message: "Income added successfully!",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 📥 GET ALL INCOME
export const getAllIncome = async (req, res) => {
  try {
    const incomes = await Income.find().sort({ date: -1 });
    res.json(incomes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✏️ UPDATE INCOME
export const updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, amount } = req.body;

    const updated = await Income.findByIdAndUpdate(
      id,
      { description, amount },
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
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ❌ DELETE INCOME
export const deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Income.findByIdAndDelete(id);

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
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 📊 DOWNLOAD EXCEL
export const downloadIncome = async (req, res) => {
  try {
    const incomes = await Income.find().sort({ date: -1 });

    const data = incomes.map((inc) => ({
      Description: inc.description,
      Amount: inc.amount,
      Date: new Date(inc.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Income");

    XLSX.writeFile(workbook, "income.xlsx");

    res.download("income.xlsx");
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 📈 OVERVIEW
export const getIncomeOverview = async (req, res) => {
  try {
    const { range = "monthly" } = req.query;
    const { start, end } = getDateRange(range);

    const incomes = await Income.find({
      date: { $gte: start, $lte: end },
    });

    const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);

    res.json({
      success: true,
      data: {
        totalIncome,
        count: incomes.length,
        range,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};