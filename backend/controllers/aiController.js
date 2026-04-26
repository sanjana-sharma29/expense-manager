import OpenAI from 'openai';
import Transaction from '../models/transactionModel.js';

export const getInsights = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(200).json({
        success: true,
        data: [
          {
            type: "alert",
            title: "API Key Missing",
            description: "Please provide an OPENAI_API_KEY in the backend .env to get real AI insights.",
            icon: "AlertTriangle",
            color: "text-amber-500",
            bgColor: "bg-amber-100 dark:bg-amber-900/30"
          }
        ]
      });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const transactions = await Transaction.find({ userId });
    
    if (transactions.length === 0) {
      return res.status(200).json({
        success: true,
        data: [
          {
            type: "suggestion",
            title: "No Data",
            description: "Add some transactions to get personalized AI insights.",
            icon: "Sparkles",
            color: "text-blue-500",
            bgColor: "bg-blue-100 dark:bg-blue-900/30"
          }
        ]
      });
    }

    // Summarize data for prompt
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    const categoryTotals = {};
    
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const prompt = `
      Analyze the following user transaction data and provide 3 brief financial insights (max 2 sentences each). 
      Format the response as a JSON array of objects. Each object must have:
      - 'type': strictly one of 'alert' (for overspending/warnings), 'positive' (for good habits/savings), or 'suggestion' (for advice).
      - 'title': A short 2-3 word title.
      - 'description': The insight text.

      Data:
      Total Income: $${totalIncome}
      Total Expense: $${totalExpense}
      Expenses by Category: ${JSON.stringify(categoryTotals)}
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const parsedContent = JSON.parse(response.choices[0].message.content);
    
    // Ensure it's an array
    const insightsArray = Array.isArray(parsedContent) ? parsedContent : 
                          parsedContent.insights ? parsedContent.insights : 
                          Object.values(parsedContent)[0];

    // Map string icons to our frontend expected format
    const mappedInsights = insightsArray.map(insight => {
      let icon = "Sparkles";
      let color = "text-blue-500";
      let bgColor = "bg-blue-100 dark:bg-blue-900/30";

      if (insight.type === 'alert') {
        icon = "AlertTriangle";
        color = "text-amber-500";
        bgColor = "bg-amber-100 dark:bg-amber-900/30";
      } else if (insight.type === 'positive') {
        icon = "TrendingUp";
        color = "text-emerald-500";
        bgColor = "bg-emerald-100 dark:bg-emerald-900/30";
      }

      return {
        ...insight,
        icon,
        color,
        bgColor
      };
    });

    res.json({
      success: true,
      data: mappedInsights,
    });
  } catch (error) {
    console.error("[ai:insights] error:", error);
    return res.status(200).json({
      success: true,
      data: [
        {
          type: "alert",
          title: "AI Unavailable",
          description:
            "AI insights are temporarily unavailable. You can still add income/expense and view your dashboard normally.",
          icon: "AlertTriangle",
          color: "text-amber-500",
          bgColor: "bg-amber-100 dark:bg-amber-900/30",
        },
        {
          type: "suggestion",
          title: "Quick Tip",
          description:
            "Track expenses daily for a week—small recurring spends are usually the easiest to optimize.",
          icon: "Sparkles",
          color: "text-blue-500",
          bgColor: "bg-blue-100 dark:bg-blue-900/30",
        },
      ],
    });
  }
};

export const getTip = async (req, res) => {
  const genericTips = [
    "Try to reduce unnecessary food expenses this week.",
    "Set aside at least 20% of your income as savings.",
    "Track small expenses—they add up quickly.",
    "Review your subscriptions and cancel what you don't use.",
    "A 24-hour cooling-off period before big purchases can save money.",
    "Consider cooking at home more often to cut dining out costs.",
    "Pay yourself first: transfer to savings as soon as you get paid.",
    "Always plan your meals before grocery shopping to avoid impulse buys.",
    "Building an emergency fund of 3-6 months' expenses is crucial."
  ];
  
  try {
    const userId = req.user?._id;
    
    if (process.env.OPENAI_API_KEY) {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const transactions = await Transaction.find({ userId }).sort({ date: -1 }).limit(15);
      
      let promptContext = "User has no recent transactions.";
      if (transactions.length > 0) {
         promptContext = `Recent transactions: ${transactions.map(t => `${t.type}: $${t.amount} for ${t.category}`).join(', ')}`;
      }

      const prompt = `Based on these recent transactions: ${promptContext}. Give a single, highly practical, and short 1-sentence financial tip for the user. Make it actionable and friendly.`;
      
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
      });
      
      const tip = response.choices[0].message.content.replace(/['"]/g, '');
      return res.json({ success: true, tip });
    }
    
    // Fallback if no OpenAI key
    const randomTip = genericTips[Math.floor(Math.random() * genericTips.length)];
    return res.json({ success: true, tip: randomTip });
    
  } catch (error) {
    console.error("Tip Error:", error);
    // On error (e.g. rate limit), return fallback tip
    const randomTip = genericTips[Math.floor(Math.random() * genericTips.length)];
    return res.json({ success: true, tip: randomTip });
  }
};
