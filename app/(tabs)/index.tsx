import { useBudgetStore } from "@/store/useBudgetStore";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {

  const income = useBudgetStore( ( state ) => state.income() );
  const expenses = useBudgetStore( ( state ) => state.expenses() );
  const total = useBudgetStore( ( state ) => state.total() );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Budget Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Total Balance</Text>
        <Text
          style={[styles.value, { color: total >= 0 ? "green" : "red" }]}
        >
          ₱{total.toFixed( 2 )}
        </Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, { flex: 1, marginRight: 10 }]}>
          <Text style={styles.label}>Income</Text>
          <Text style={[styles.value, { color: "green" }]}>
            ₱{income.toFixed( 2 )}
          </Text>
        </View>
        <View style={[styles.card, { flex: 1 }]}>
          <Text style={styles.label}>Expenses</Text>
          <Text style={[styles.value, { color: "red" }]}>
            ₱{expenses.toFixed( 2 )}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create( {
  container: { flex: 1, padding: 20, backgroundColor: "#2D2D30", paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#fff" },
  row: { flexDirection: "row", marginTop: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    elevation: 2,
  },
  label: { fontSize: 14, color: "#555" },
  value: { fontSize: 20, fontWeight: "bold", marginTop: 5 },
} );
