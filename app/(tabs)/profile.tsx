import InitialAvatar from "@/components/profile/InitialAvatar";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function ProfileScreen() {
    return (
        <View style={styles.container}>
            {/* Profile Avatar */}
            <InitialAvatar username="renz jaskinn" />

            {/* Name */}
            <Text style={styles.name}>Jaskin Renz</Text>
            <Text style={styles.username}>@jaskin</Text>

            {/* Bio */}
            <Text style={styles.bio}>
                Fullstack Developer • React Native | Node.js | AWS
            </Text>

            {/* Actions */}
            <View style={styles.actions}>
                <TouchableOpacity style={[styles.btn, styles.editBtn]}>
                    <Text style={styles.btnText}>Edit Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.logoutBtn]}>
                    <Text style={styles.btnText}>Log Out</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create( {
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        backgroundColor: "#2D2D30", // Dark background
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        marginBottom: 15,
        borderWidth: 3,
        borderColor: "#1E90FF", // Blue border around avatar
    },
    name: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#fff",
    },
    username: {
        fontSize: 16,
        color: "#aaa",
        marginBottom: 10,
    },
    bio: {
        fontSize: 14,
        color: "#ccc",
        textAlign: "center",
        marginBottom: 30,
    },
    actions: {
        width: "100%",
        gap: 12,
    },
    btn: {
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
    },
    editBtn: {
        backgroundColor: "#1E90FF", // Blue
    },
    logoutBtn: {
        backgroundColor: "#E74C3C", // Red
    },
    btnText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
} );