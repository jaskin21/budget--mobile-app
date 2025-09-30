import { useBudgetStore } from "@/store/useBudgetStore";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    ActivityIndicator,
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

    const [type, setType] = useState<"income" | "expense">( "income" );
    const [title, setTitle] = useState( "" );
    const [desc, setDesc] = useState( "" );
    const [amount, setAmount] = useState( "" );
    const [category, setCategory] = useState( "" );
    const [showModal, setShowModal] = useState( false );
    const [loading, setLoading] = useState( false );
    const [success, setSuccess] = useState( false );

    const handleAdd = () => {
        if ( !title || !amount || !category ) return;

        const value = Number( amount );
        if ( isNaN( value ) || value <= 0 ) return;

        setLoading( true );

        setTimeout( () => {
            addTransaction(
                title,
                type === "expense" ? -value : value,
                type,
                category,
                desc
            );

            setLoading( false );
            setSuccess( true );

            // reset form
            setTitle( "" );
            setDesc( "" );
            setAmount( "" );
            setCategory( "" );

            // hide success after 1.5s
            setTimeout( () => setSuccess( false ), 1500 );
        }, 1200 );
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.container}>
                <ScrollView
                    contentContainerStyle={{ paddingBottom: 120 }}
                    keyboardShouldPersistTaps="handled"
                >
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

                    {/* Category Picker */}
                    <TouchableOpacity
                        style={styles.catPicker}
                        onPress={() => setShowModal( true )}
                    >
                        <Text style={{ color: "#fff", fontSize: 16 }}>
                            {category ? `${category}` : "Select Category"}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>

                {/* Button fixed at bottom */}
                <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
                    <Text style={styles.addBtnText}>Add Transaction</Text>
                </TouchableOpacity>

                {/* Category Modal */}
                <Modal visible={showModal} animationType="slide" transparent>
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
                            <TouchableOpacity
                                style={styles.closeBtn}
                                onPress={() => setShowModal( false )}
                            >
                                <Text style={{ color: "#fff" }}>Close</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

                {/* Loading / Success Overlay */}
                <Modal visible={loading || success} transparent animationType="fade">
                    <View style={styles.overlay}>
                        <View style={styles.loadingBox}>
                            {loading ? (
                                <>
                                    <ActivityIndicator size={64} color="#1E90FF" />
                                    <Text style={styles.overlayText}>Processing...</Text>
                                </>
                            ) : success ? (
                                <>
                                    <Icon name="check-circle" size={64} color="#4CAF50" />
                                    <Text style={styles.overlayText}>Added Successfully!</Text>
                                </>
                            ) : null}
                        </View>
                    </View>
                </Modal>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create( {
    container: { flex: 1, backgroundColor: "#2D2D30", paddingTop: 60, paddingHorizontal: 20 },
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
        backgroundColor: "#666", // changed to gray
        borderRadius: 8,
        marginBottom: 20,
        alignItems: "center",
    },
    addBtn: {
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
        padding: 18,
        backgroundColor: "#1E90FF", // keep blue for Add
        borderRadius: 10,
        alignItems: "center",
    },
    addBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
    modalContent: {
        backgroundColor: "#3A3A3D",
        padding: 20,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    label: { fontSize: 16, marginBottom: 12, fontWeight: "bold", color: "#fff", textAlign: "center" },
    catGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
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
    closeBtn: {
        marginTop: 10,
        padding: 12,
        borderRadius: 8,
        backgroundColor: "#555",
        alignItems: "center",
    },
    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center" },
    loadingBox: {
        backgroundColor: "#2D2D30",
        padding: 30,
        borderRadius: 16,
        alignItems: "center",
        width: 220, // fixed size for both
    },
    overlayText: { color: "#fff", marginTop: 12, fontSize: 16 },
} );