import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function InitialAvatar( { username }: { username: string } ) {
    const initials = username
        .split( " " )
        .map( ( word ) => word[0] )
        .join( "" )
        .toUpperCase();

    return (
        <View style={styles.wrapper}>
            <View style={styles.avatar}>
                <Text style={styles.initial}>{initials}</Text>

                {/* Online Indicator */}
                <View style={styles.onlineIndicator} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create( {
    wrapper: {
        alignItems: "center",
        justifyContent: "center",
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        marginBottom: 15,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#1E90FF", // Blue background
        borderWidth: 4,
        borderColor: "transparent", // modern green border
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6, // shadow for Android
        position: "relative",
    },
    initial: {
        fontSize: 48, // larger text
        color: "#fff",
        fontWeight: "bold",
    },
    onlineIndicator: {
        position: "absolute",
        bottom: 5,
        right: 5,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#22c55e", // green
        borderWidth: 3,
        borderColor: "#fff", // white border around dot for contrast
    },
} );