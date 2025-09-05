import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./globals.css";
export default function RootLayout() {
	return (
		<SafeAreaProvider >
			<StatusBar style="dark" />
			<Stack
				screenOptions={{
					headerShown: false,
					contentStyle: {
						backgroundColor: "#F9FAFB",
					},
				}}
			>
				<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
				<Stack.Screen
					name="create-task"
					options={{
						headerShown: false,
						presentation: "modal",
					}}
				/>
				<Stack.Screen
					name="task/[id]"
					options={{
						headerShown: false,
						presentation: "card",
					}}
				/>
			</Stack>
		</SafeAreaProvider>
	);
}
