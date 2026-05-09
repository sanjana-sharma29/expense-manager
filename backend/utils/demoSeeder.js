import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/userModel.js";
import Transaction from "../models/transactionModel.js";

const demoUser = {
  name: "sanjana kumari",
  email: "sanjana8117@gmail.com",
  password: "29-04-2005-sanjana",
};

const demoIncomes = [
  { description: "April Salary", amount: 20000, category: "Salary", date: new Date("2024-04-01") },
  { description: "May Salary", amount: 20000, category: "Salary", date: new Date("2024-05-01") },
  { description: "Freelancing", amount: 12000, category: "Freelance", date: new Date("2024-05-05") },
  { description: "YouTube Revenue", amount: 8000, category: "Online", date: new Date("2024-05-10") },
  { description: "Bonus", amount: 5000, category: "Bonus", date: new Date("2024-05-15") },
];

const demoExpenses = [
  { description: "House Rent", amount: 4000, category: "Housing", date: new Date("2024-05-02") },
  { description: "Pizza", amount: 400, category: "Food", date: new Date("2024-05-06") },
  { description: "Internet Bill", amount: 1200, category: "Utilities", date: new Date("2024-05-08") },
  { description: "Shopping", amount: 3000, category: "Shopping", date: new Date("2024-05-12") },
  { description: "Netflix Subscription", amount: 500, category: "Entertainment", date: new Date("2024-05-14") },
];

export const seedDemoData = async () => {
  try {
    const userCount = await User.countDocuments();
    
    // Only seed if database is empty
    if (userCount === 0) {
      console.log("No users found. Seeding demo data...");

      // 1. Create User
      const hashedPassword = await bcrypt.hash(demoUser.password, 10);
      const user = await User.create({
        name: demoUser.name,
        email: demoUser.email,
        password: hashedPassword,
      });

      console.log("Demo user created successfully.");

      // 2. Prepare Transactions
      const incomes = demoIncomes.map((inc) => ({
        ...inc,
        userId: user._id,
        type: "income",
      }));

      const expenses = demoExpenses.map((exp) => ({
        ...exp,
        userId: user._id,
        type: "expense",
      }));

      // 3. Insert Transactions
      await Transaction.insertMany([...incomes, ...expenses]);

      console.log("Demo incomes and expenses seeded successfully.");
    } else {
      console.log("Database already contains data. Skipping demo data seed.");
    }
  } catch (error) {
    console.error("Error seeding demo data:", error);
  }
};
