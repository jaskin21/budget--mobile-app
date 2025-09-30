import { useBudgetStore } from "@/store/useBudgetStore";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

export default function TransactionsScreen() {
    const transactions = useBudgetStore( ( s ) => s.transactions );
    const total = useBudgetStore( ( state ) => state.total() );


    return (
        <View style={styles.container}>
            {/* Total */}
            <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total Balance</Text>
                <Text
                    style={[
                        styles.totalValue,
                        { color: total >= 0 ? "green" : "red" },
                    ]}
                >
                    ₱{( Math.abs( total ).toLocaleString( "en-PH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    } ) )}
                </Text>
            </View>

            {/* Transaction List */}
            <FlatList
                data={[...transactions].sort(
                    ( a, b ) => new Date( b.date ).getTime() - new Date( a.date ).getTime()
                )}
                keyExtractor={( item ) => item.id}
                renderItem={( { item } ) => (
                    <View style={styles.txItem}>
                        <View>
                            <Text style={styles.txTitle}>{item.title}</Text>
                            <Text style={styles.txDesc}>
                                {item.category} • {new Date( item.date ).toLocaleDateString()}
                            </Text>
                            {item.description ? (
                                <Text style={styles.txDesc}>{item.description}</Text>
                            ) : null}
                        </View>
                        <Text
                            style={[
                                styles.txAmount,
                                { color: item.type === "income" ? "green" : "red" },
                            ]}
                        >
                            {item.type === "income" ? "+" : "-"}₱
                            {Math.abs( item.amount ).toLocaleString( "en-PH", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            } )}
                        </Text>
                    </View>
                )}
            />

        </View>
    );
}

const styles = StyleSheet.create( {
    container: { flex: 1, padding: 20, backgroundColor: "#2D2D30", paddingTop: 100 },
    totalBox: {
        marginBottom: 20,
        padding: 15,
        borderRadius: 10,
        backgroundColor: "#f2f2f2",
        alignItems: "center",
    },
    totalLabel: { fontSize: 16, color: "#444" },
    totalValue: { fontSize: 24, fontWeight: "bold" },
    txItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 12,
        marginBottom: 8,
        backgroundColor: "#fff",
        borderRadius: 8,
        elevation: 2,
    },
    txTitle: { fontSize: 16, fontWeight: "bold" },
    txDesc: { fontSize: 12, color: "#666" },
    txAmount: { fontSize: 16, fontWeight: "bold" },
} );