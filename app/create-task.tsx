import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
	Alert,
	Platform,
	SafeAreaView,
	ScrollView,
	StatusBar,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useTasks } from "../src/hooks/useTasks";
import { CreateTaskInput, TaskCategory } from "../src/types";
interface FormData {
	title: string;
	description: string;
	location: string;
	executionDate: Date;
	executionTime: Date;
	category: TaskCategory | null;
}

export default function CreateTaskScreen() {
	const { categories, addTask } = useTasks();
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [showTimePicker, setShowTimePicker] = useState(false);
	const [creating, setCreating] = useState(false);

	const {
		control,
		handleSubmit,
		formState: { errors },
		watch,
		setValue,
		reset,
	} = useForm<FormData>({
		defaultValues: {
			title: "",
			description: "",
			location: "",
			executionDate: new Date(),
			executionTime: new Date(),
			category: null,
		},
	});

	const watchedCategory = watch("category");
	const watchedDate = watch("executionDate");
	const watchedTime = watch("executionTime");

	const onSubmit = async (data: FormData) => {
		if (!data.category) {
			Alert.alert("Error", "Please select a category");
			return;
		}

		try {
			setCreating(true);

			const taskData: CreateTaskInput = {
				title: data.title.trim(),
				description: data.description.trim(),
				location: data.location.trim() || undefined,
				category: data.category,
				executionDate: data.executionDate.toISOString(),
				executionTime: data.executionTime.toTimeString().slice(0, 5),
			};

			await addTask(taskData);

			Alert.alert("Success", "Task created!", [
				{ text: "OK", onPress: () => router.back() },
			]);
		} catch (error) {
			Alert.alert("Error", "Failed to create task");
			console.error("Error creating task:", error);
		} finally {
			setCreating(false);
		}
	};

	const formatDate = (date: Date) => {
		return date.toLocaleDateString("en-US", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const formatTime = (time: Date) => {
		return time.toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const onDateChange = (event: any, selectedDate?: Date) => {
		setShowDatePicker(false);
		if (selectedDate) {
			setValue("executionDate", selectedDate);
		}
	};

	const onTimeChange = (event: any, selectedTime?: Date) => {
		setShowTimePicker(false);
		if (selectedTime) {
			setValue("executionTime", selectedTime);
		}
	};

	return (
		<SafeAreaView className="flex-1 bg-gray-50 pt-6">
			<StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

			{/* Header */}
			<View className="flex-row items-center justify-between px-4 py-4">
				<TouchableOpacity
					onPress={() => router.back()}
					className="p-2"
					activeOpacity={0.7}
				>
					<Feather name="x" size={24} color="#374151" />
				</TouchableOpacity>
			</View>

			<ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
				<View className="p-6">
					<View className="mb-6">
						<Controller
							control={control}
							name="title"
							rules={{
								required: "Title is required",
								minLength: {
									value: 3,
									message: "Minimum 3 characters",
								},
							}}
							render={({ field: { onChange, onBlur, value } }) => (
								<TextInput
									className=" border-b border-gray-200 rounded-lg  py-3 text-gray-900 font-bold text-xl"
									placeholder="Enter task title"
									placeholderTextColor="#9CA3AF"
									value={value}
									onChangeText={onChange}
									onBlur={onBlur}
									autoCapitalize="sentences"
								/>
							)}
						/>
						{errors.title && (
							<Text className="text-red-500 text-sm mt-1">
								{errors.title.message}
							</Text>
						)}
					</View>

					<View className="mb-6">
						<Text className="text-base font-medium text-gray-900 mb-3">
							Description
						</Text>
						<Controller
							control={control}
							name="description"
							render={({ field: { onChange, onBlur, value } }) => (
								<TextInput
									className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-gray-900"
									placeholder="Add description..."
									placeholderTextColor="#9CA3AF"
									value={value}
									onChangeText={onChange}
									onBlur={onBlur}
									multiline
									numberOfLines={3}
									textAlignVertical="top"
									autoCapitalize="sentences"
								/>
							)}
						/>
					</View>

					<View className="mb-6">
						<Text className="text-base font-medium text-gray-900 mb-3">
							Execution date
						</Text>
						<TouchableOpacity
							onPress={() => setShowDatePicker(true)}
							className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
							activeOpacity={0.7}
						>
							<View className="flex-row items-center">
								<Feather name="calendar" size={20} color="#6B7280" />
								<Text className="text-gray-900 ml-3">
									{formatDate(watchedDate)}
								</Text>
							</View>
							<Feather name="chevron-down" size={20} color="#6B7280" />
						</TouchableOpacity>
					</View>

					<View className="mb-6">
						<Text className="text-base font-medium text-gray-900 mb-3">
							Execution time
						</Text>
						<TouchableOpacity
							onPress={() => setShowTimePicker(true)}
							className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex-row items-center justify-between"
							activeOpacity={0.7}
						>
							<View className="flex-row items-center">
								<Feather name="clock" size={20} color="#6B7280" />
								<Text className="text-gray-900 ml-3">
									{formatTime(watchedTime)}
								</Text>
							</View>
							<Feather name="chevron-down" size={20} color="#6B7280" />
						</TouchableOpacity>
					</View>

					<View className="mb-6">
						<Text className="text-base font-medium text-gray-900 mb-3">
							Category
						</Text>
						<View className="flex-row flex-wrap">
							{categories.map(category => (
								<TouchableOpacity
									key={category.id}
									onPress={() => setValue("category", category)}
									className={`mr-3 mb-3 px-4 py-2 rounded-full border ${
										watchedCategory?.id === category.id
											? "border-transparent"
											: "border-gray-200 bg-white"
									}`}
									style={{
										backgroundColor:
											watchedCategory?.id === category.id
												? category.color
												: "white",
									}}
									activeOpacity={0.8}
								>
									<Text
										className={`font-medium ${
											watchedCategory?.id === category.id
												? "text-white"
												: "text-gray-700"
										}`}
									>
										{category.name}
									</Text>
								</TouchableOpacity>
							))}
						</View>
					</View>

					<View className="mb-8">
						<Text className="text-base font-medium text-gray-900 mb-3">
							Location (optional)
						</Text>
						<Controller
							control={control}
							name="location"
							render={({ field: { onChange, onBlur, value } }) => (
								<View className="flex-row items-center bg-white border border-gray-200 rounded-lg">
									<View className="pl-4">
										<Feather name="map-pin" size={20} color="#6B7280" />
									</View>
									<TextInput
										className="flex-1 px-3 py-3 text-gray-900"
										placeholder="Enter address or place"
										placeholderTextColor="#9CA3AF"
										value={value}
										onChangeText={onChange}
										onBlur={onBlur}
										autoCapitalize="words"
									/>
								</View>
							)}
						/>
					</View>
				</View>
			</ScrollView>

			{showDatePicker && (
				<DateTimePicker
					value={watchedDate}
					mode="date"
					display={Platform.OS === "ios" ? "spinner" : "default"}
					onChange={onDateChange}
					minimumDate={new Date()}
				/>
			)}

			{showTimePicker && (
				<DateTimePicker
					value={watchedTime}
					mode="time"
					display={Platform.OS === "ios" ? "spinner" : "default"}
					onChange={onTimeChange}
				/>
			)}
			<TouchableOpacity
				onPress={handleSubmit(onSubmit)}
				disabled={creating}
				className="absolute bottom-6 right-6 px-10 py-5  bg-blue-600 rounded-full flex-row gap-4 items-center justify-center shadow-lg"
				activeOpacity={0.8}
				style={{
					shadowColor: "#3B82F6",
					shadowOffset: { width: 0, height: 4 },
					shadowOpacity: 0.3,
					shadowRadius: 8,
					elevation: 8,
				}}
			>
				<Text
					className={`font-medium text-lg ${
						creating ? "text-gray-500" : "text-white"
					}`}
				>
					{creating ? "Creating..." : "Create"}
				</Text>
				<Feather name="arrow-up" size={24} color="white" />
			</TouchableOpacity>
		</SafeAreaView>
	);
}
