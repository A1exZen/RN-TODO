import React from "react";
import { SafeAreaView, StatusBar, Text } from "react-native";

export default function SettingsScreen() {
	return (
		<SafeAreaView
			className="flex-1 bg-gray-50 pt-6"
			edges={["top", "left", "right"]}
		>
			<StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

			<Text className="text-3xl font-bold text-gray-900 mb-1 mt-5 ml-5">
				Settings
			</Text>
		</SafeAreaView>
	);
}
