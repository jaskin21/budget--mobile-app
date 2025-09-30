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

export const useBudgetStore = create<BudgetState>( ( set, get ) => {
    // 🔹 helper function (avoids repeating filter+reduce everywhere)
    const sumByType = ( type: "income" | "expense" ) =>
        get()
            .transactions.filter( ( t ) => t.type === type )
            .reduce( ( sum, t ) => sum + t.amount, 0 );

    return {
        transactions: [],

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

        // ✅ cleaner methods
        income: () => sumByType( "income" ),
        expenses: () => sumByType( "expense" ),
        total: () => sumByType( "income" ) + sumByType( "expense" ),
    };
} );