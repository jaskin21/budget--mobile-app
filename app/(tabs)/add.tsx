import { useBudgetStore } from "@/store/useBudgetStore";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    Button,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type IconName = React.ComponentProps<typeof Icon>["name"];

const categories: { name: string; icon: IconName }[] = [
    { name: "Food", icon: "silverware-fork-knife" },
    { name: "Transport", icon: "bus" },
    { name: "Shopping", icon: "shopping" },
    { name: "Bills", icon: "file-document" },
    { name: "Health", icon: "heart" },
    { name: "Entertainment", icon: "gamepad-variant" },
    { name: "Salary", icon: "cash" },
    { name: "Other", icon: "dots-horizontal" },
];

export default function AddTransactionScreen() {
    const { addTransaction } = useBudgetStore();

    const [type, setType] = useState<"income" | "expense">( "expense" );
    const [title, setTitle] = useState( "" );
    const [desc, setDesc] = useState( "" );
    const [amount, setAmount] = useState( "" );
    const [category, setCategory] = useState( "" );
    const [showModal, setShowModal] = useState( false );

    const handleAdd = () => {
        if ( !title || !amount || !category ) {
            alert( "Please fill out all fields" );
            return;
        }

        const value = Number( amount );
        if ( isNaN( value ) || value <= 0 ) {
            alert( "Enter a valid amount" );
            return;
        }

        addTransaction(
            title,
            type === "expense" ? -value : value,
            type,
            category,
            desc
        );

        setTitle( "" );
        setDesc( "" );
        setAmount( "" );
        setCategory( "" );

        alert( "Transaction added!" );
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.container}>
                <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
                    <Text style={styles.title}>Add Transaction</Text>

                    {/* Income / Expense Switch */}
                    <View style={styles.row}>
                        <TouchableOpacity
                            style={[styles.typeBtn, type === "income" && styles.activeIncome]}
                            onPress={() => setType( "income" )}
                        >
                            <Text style={styles.typeText}>Income</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.typeBtn, type === "expense" && styles.activeExpense]}
                            onPress={() => setType( "expense" )}
                        >
                            <Text style={styles.typeText}>Expense</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Inputs */}
                    <TextInput
                        style={styles.input}
                        placeholder="Title"
                        placeholderTextColor="#aaa"
                        value={title}
                        onChangeText={setTitle}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Description"
                        placeholderTextColor="#aaa"
                        value={desc}
                        onChangeText={setDesc}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Amount"
                        placeholderTextColor="#aaa"
                        keyboardType="numeric"
                        value={amount}
                        onChangeText={setAmount}
                    />

                    {/* Category Picker Button */}
                    <TouchableOpacity
                        style={styles.catPicker}
                        onPress={() => setShowModal( true )}
                    >
                        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
                            {category ? `${category}` : "Select Category"}
                        </Text>
                    </TouchableOpacity>

                    <Button title="Add Transaction" onPress={handleAdd} />
                </ScrollView>

                {/* Modal for Categories */}
                <Modal
                    visible={showModal}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setShowModal( false )}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.label}>Select Category</Text>
                            <View style={styles.catGrid}>
                                {categories.map( ( cat ) => (
                                    <TouchableOpacity
                                        key={cat.name}
                                        style={[
                                            styles.catBtn,
                                            category === cat.name && styles.activeCategory,
                                        ]}
                                        onPress={() => {
                                            setCategory( cat.name );
                                            setShowModal( false );
                                        }}
                                    >
                                        <Icon
                                            name={cat.icon}
                                            size={24}
                                            color={category === cat.name ? "#fff" : "#ccc"}
                                        />
                                        <Text
                                            style={[
                                                styles.catText,
                                                category === cat.name && { color: "#fff" },
                                            ]}
                                        >
                                            {cat.name}
                                        </Text>
                                    </TouchableOpacity>
                                ) )}
                            </View>
                            <Button title="Close" onPress={() => setShowModal( false )} />
                        </View>
                    </View>
                </Modal>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create( {
    container: {
        flex: 1,
        backgroundColor: "#2D2D30",
        paddingTop: 60,
        paddingHorizontal: 20,
    },
    title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#fff" },
    row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
    typeBtn: {
        flex: 1,
        padding: 15,
        borderRadius: 8,
        backgroundColor: "#444",
        alignItems: "center",
        marginHorizontal: 5,
    },
    activeIncome: { backgroundColor: "#4CAF50" },
    activeExpense: { backgroundColor: "#E74C3C" },
    typeText: { fontSize: 16, fontWeight: "bold", color: "#fff" },
    input: {
        borderWidth: 1,
        borderColor: "#555",
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        backgroundColor: "#3A3A3D",
        color: "#fff",
    },
    catPicker: {
        padding: 15,
        backgroundColor: "#1E90FF",
        borderRadius: 8,
        marginBottom: 20,
        alignItems: "center",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#3A3A3D",
        padding: 20,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    label: {
        fontSize: 16,
        marginBottom: 12,
        fontWeight: "bold",
        color: "#fff",
        textAlign: "center",
    },
    catGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    catBtn: {
        width: "30%",
        padding: 12,
        marginVertical: 8,
        borderRadius: 12,
        backgroundColor: "#444",
        alignItems: "center",
    },
    activeCategory: { backgroundColor: "#1E90FF" },
    catText: { marginTop: 6, color: "#ccc", fontSize: 12 },
} );