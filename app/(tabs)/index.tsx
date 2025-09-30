import { useBudgetStore } from "@/store/useBudgetStore";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";

// Color palette for categories
const colors = [
  "#3B82F6", // blue
  "#EF4444", // red
  "#F59E0B", // yellow
  "#10B981", // green
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#14B8A6", // teal
  "#F97316", // orange
];

export default function HomeScreen() {
  const transactions = useBudgetStore( ( state ) => state.transactions );
  const income = useBudgetStore( ( state ) => state.income() );
  const expenses = useBudgetStore( ( state ) => state.expenses() );
  const total = useBudgetStore( ( state ) => state.total() );

  const [activeTab, setActiveTab] = useState<"expenses" | "income">( "income" );

  // ✅ Group by category
  const groupByCategory = ( type: "income" | "expense" ) => {
    const categoryTotals: { [key: string]: number } = {};
    transactions
      .filter( ( t ) => t.type === type )
      .forEach( ( t ) => {
        categoryTotals[t.category] =
          ( categoryTotals[t.category] || 0 ) + t.amount;
      } );

    return Object.entries( categoryTotals ).map( ( [category, value], index ) => ( {
      value: Math.abs( value ),
      color: colors[index % colors.length],
      text: category,
    } ) );
  };

  const expensesData = groupByCategory( "expense" );
  const incomeData = groupByCategory( "income" );

  const chartData = activeTab === "expenses" ? expensesData : incomeData;
  const grandTotal = chartData.reduce( ( sum, item ) => sum + item.value, 0 );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Budget Dashboard</Text>

      {/* Balance Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Total Balance</Text>
        <Text style={[styles.value, { color: total >= 0 ? "green" : "red" }]}>
          ₱{( Math.abs( total ).toLocaleString( "en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          } ) )}
        </Text>
      </View>

      {/* Income vs Expenses row */}
      <View style={styles.row}>
        <View style={[styles.card, { flex: 1, marginRight: 10 }]}>
          <Text style={styles.label}>Income</Text>

          <Text
            style={[styles.value, { color: "green" }]}
          >
            ₱{( Math.abs( income ).toLocaleString( "en-PH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            } ) )}
          </Text>
        </View>
        <View style={[styles.card, { flex: 1 }]}>
          <Text style={styles.label}>Expenses</Text>

          <Text
            style={[styles.value, { color: "red" }]}
          >
            ₱{( Math.abs( expenses ).toLocaleString( "en-PH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            } ) )}
          </Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
       
        <TouchableOpacity
          style={[styles.tab, activeTab === "income" && styles.activeTab]}
          onPress={() => setActiveTab( "income" )}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "income" && styles.activeTabText,
            ]}
          >
            Income
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "expenses" && styles.activeTab]}
          onPress={() => setActiveTab( "expenses" )}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "expenses" && styles.activeTabText,
            ]}
          >
            Expenses
          </Text>
        </TouchableOpacity>
      </View>

      {/* Pie Chart or Empty State */}
      <View style={{ marginTop: 20, alignItems: "center" }}>
        {chartData.length > 0 ? (
          <>
            <PieChart
              data={chartData}
              donut
              radius={110}
              innerRadius={70}
              showText={false}
              textColor="#fff"
              textSize={12}
              centerLabelComponent={() => (
                <View>
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 16,
                      fontWeight: "bold",
                    }}
                  >
                    ₱{grandTotal.toFixed( 0 )}
                  </Text>
                  <Text style={{ color: "#aaa", fontSize: 12 }}>Total</Text>
                </View>
              )}
            />

            {/* Legends */}
            <View style={styles.legends}>
              {chartData.map( ( item, index ) => {
                const percentage = (
                  ( item.value / ( grandTotal || 1 ) ) *
                  100
                ).toFixed( 0 );
                return (
                  <View key={index} style={styles.legendItem}>
                    <View
                      style={[
                        styles.legendColor,
                        { backgroundColor: item.color },
                      ]}
                    />
                    <Text style={styles.legendText}>
                      {item.text} ({percentage}%)
                    </Text>
                  </View>
                );
              } )}
            </View>
          </>
        ) : (
          <Text style={{ color: "#aaa", marginTop: 20 }}>
            No {activeTab} transactions yet
          </Text>
        )}
      </View>
    </View >
  );
}

const styles = StyleSheet.create( {
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#2D2D30",
    paddingTop: 60,
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#fff" },

  // Cards
  row: { flexDirection: "row", marginTop: 20 },
  card: {
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
    alignItems: "center",
    justifyContent: "center",   // keeps text centered
    height: 80,                 // ⬅️ fixed height
  },
  label: { fontSize: 14, color: "#374151" }, // darker gray for text
  value: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 2, // less spacing between label and value
  },


  // Tabs
  tabs: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    backgroundColor: "#3A3A3D",
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#4B4B4F",
  },
  tabText: { color: "#aaa", fontSize: 14, fontWeight: "500" },
  activeTabText: { color: "#fff", fontWeight: "bold" },

  // Legends
  legends: {
    marginTop: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    marginBottom: 6,
  },
  legendColor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 6,
  },
  legendText: { color: "#fff", fontSize: 13 },
} );