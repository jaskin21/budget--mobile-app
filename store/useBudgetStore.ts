import { create } from "zustand";

export type Transaction = {
    id: string;
    title: string;
    description?: string;
    amount: number;
    type: "expense" | "income";
    category: string;
    date: string;
};

type BudgetState = {
    transactions: Transaction[];
    addTransaction: (
        title: string,
        amount: number,
        type: "expense" | "income",
        category: string,
        description?: string
    ) => void;
    clearTransactions: () => void;
    income: () => number;
    expenses: () => number;
    total: () => number;
};

// 🔹 Dummy seed data (24 entries: 14 expenses, 10 income)
const dummyTransactions: Transaction[] = [
    { id: "1", title: "Salary", amount: 50000, type: "income", category: "Job", date: "2025-09-01T10:00:00Z" },
    { id: "2", title: "Groceries", amount: -3000, type: "expense", category: "Food", date: "2025-09-01T17:00:00Z" },

    { id: "3", title: "Freelance Project", amount: 12000, type: "income", category: "Freelance", date: "2025-09-02T14:00:00Z" },
    { id: "4", title: "Rent", amount: -15000, type: "expense", category: "Housing", date: "2025-09-02T20:00:00Z" },

    { id: "5", title: "Stocks", amount: 8000, type: "income", category: "Investments", date: "2025-09-03T09:30:00Z" },
    { id: "6", title: "Electric Bill", amount: -2500, type: "expense", category: "Utilities", date: "2025-09-03T18:00:00Z" },

    { id: "7", title: "Gift", amount: 2000, type: "income", category: "Other", date: "2025-09-04T12:00:00Z" },
    { id: "8", title: "Internet Bill", amount: -1200, type: "expense", category: "Utilities", date: "2025-09-04T20:00:00Z" },

    { id: "9", title: "Dividends", amount: 1500, type: "income", category: "Investments", date: "2025-09-05T08:00:00Z" },
    { id: "10", title: "Transportation", amount: -1500, type: "expense", category: "Transport", date: "2025-09-05T19:00:00Z" },

    { id: "11", title: "Online Course Sales", amount: 3500, type: "income", category: "Side Hustle", date: "2025-09-06T15:00:00Z" },
    { id: "12", title: "Dining Out", amount: -1800, type: "expense", category: "Food", date: "2025-09-06T21:00:00Z" },

    { id: "13", title: "Bonus", amount: 7000, type: "income", category: "Job", date: "2025-09-07T11:00:00Z" },
    { id: "14", title: "Gym Membership", amount: -1200, type: "expense", category: "Health", date: "2025-09-07T06:00:00Z" },

    { id: "15", title: "Rental Income", amount: 10000, type: "income", category: "Property", date: "2025-09-08T09:00:00Z" },
    { id: "16", title: "Clothes", amount: -2200, type: "expense", category: "Shopping", date: "2025-09-08T19:00:00Z" },

    { id: "17", title: "Crypto Profit", amount: 2500, type: "income", category: "Investments", date: "2025-09-09T16:00:00Z" },
    { id: "18", title: "Phone Plan", amount: -999, type: "expense", category: "Utilities", date: "2025-09-09T21:00:00Z" },

    { id: "19", title: "Part-Time Job", amount: 4000, type: "income", category: "Job", date: "2025-09-10T18:00:00Z" },
    { id: "20", title: "Netflix", amount: -499, type: "expense", category: "Entertainment", date: "2025-09-10T22:00:00Z" },

    { id: "21", title: "Spotify", amount: -299, type: "expense", category: "Entertainment", date: "2025-09-11T21:30:00Z" },
    { id: "22", title: "Coffee", amount: -250, type: "expense", category: "Food", date: "2025-09-12T09:00:00Z" },

    { id: "23", title: "Shoes", amount: -3500, type: "expense", category: "Shopping", date: "2025-09-13T15:00:00Z" },
    { id: "24", title: "Medicine", amount: -800, type: "expense", category: "Health", date: "2025-09-14T10:00:00Z" },
];

export const useBudgetStore = create<BudgetState>( ( set, get ) => {
    // helper function
    const sumByType = ( type: "income" | "expense" ) =>
        get()
            .transactions.filter( ( t ) => t.type === type )
            .reduce( ( sum, t ) => sum + t.amount, 0 );

    return {
        transactions: dummyTransactions, // 🔹 preload with dummy data

        addTransaction: ( title, amount, type, category, description = "" ) => {
            const newTx: Transaction = {
                id: Date.now().toString(),
                title,
                description,
                amount,
                type,
                category,
                date: new Date().toISOString(),
            };

            set( ( state ) => ( {
                transactions: [newTx, ...state.transactions],
            } ) );
        },

        clearTransactions: () => set( { transactions: [] } ),

        income: () => sumByType( "income" ),
        expenses: () => sumByType( "expense" ),
        total: () => sumByType( "income" ) + sumByType( "expense" ),
    };
} );