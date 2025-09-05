import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { useTasks } from "../../src/hooks/useTasks";
import { TaskCategory, TaskStatus } from "../../src/types";

interface FormData {
	title: string;
	description: string;
	location: string;
	executionDate: Date;
	executionTime: Date;
	category: TaskCategory | null;
	status: TaskStatus;
}

export default function TaskDetailScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const { tasks, categories, updateTask, deleteTask } = useTasks();

	const [isEditing, setIsEditing] = useState(false);
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [showTimePicker, setShowTimePicker] = useState(false);
	const [updating, setUpdating] = useState(false);

	const task = tasks.find(t => t.id === id);

	const {
		control,
		handleSubmit,
		formState: { errors },
		watch,
		setValue,
		reset,
	} = useForm<FormData>();

	const watchedCategory = watch("category");
	const watchedDate = watch("executionDate");
	const watchedTime = watch("executionTime");
	const watchedStatus = watch("status");

	useEffect(() => {
		if (task) {
			reset({
				title: task.title,
				description: task.description,
				location: task.location || "",
				executionDate: new Date(task.executionDate),
				executionTime: new Date(`2000-01-01T${task.executionTime}:00`),
				category: task.category,
				status: task.status,
			});
		}
	}, [task, reset]);

	if (!task) {
		return (
			<SafeAreaView className="flex-1 bg-gray-50">
				<View className="flex-1 justify-center items-center">
					<Feather name="alert-circle" size={64} color="#EF4444" />
					<Text className="text-lg font-medium text-gray-900 mt-4 mb-2">
						Task not found
					</Text>
					<TouchableOpacity
						onPress={() => router.back()}
						className="px-6 py-2 bg-blue-600 rounded-lg"
					>
						<Text className="text-white font-medium">Back</Text>
					</TouchableOpacity>
				</View>
			</SafeAreaView>
		);
	}

	const onSubmit = async (data: FormData) => {
		if (!data.category) {
			Alert.alert("Error", "Please select a category");
			return;
		}

		try {
			setUpdating(true);

			const updates = {
				title: data.title.trim(),
				description: data.description.trim(),
				location: data.location.trim() || undefined,
				category: data.category,
				executionDate: data.executionDate.toISOString(),
				executionTime: data.executionTime.toTimeString().slice(0, 5),
				status: data.status,
			};

			await updateTask(task.id, updates);
			setIsEditing(false);

			Alert.alert("Success", "Task updated!");
		} catch (error) {
			Alert.alert("Error", "Failed to update task");
			console.error("Error updating task:", error);
		} finally {
			setUpdating(false);
		}
	};

	const handleDelete = () => {
		Alert.alert("Delete task", "Are you sure you want to delete this task?", [
			{ text: "Cancel", style: "cancel" },
			{
				text: "Delete",
				style: "destructive",
				onPress: async () => {
					await deleteTask(task.id);
					router.back();
				},
			},
		]);
	};

	const getStatusLabel = (status: TaskStatus) => {
		const statusLabels = {
			pending: "Pending",
			"in-progress": "In progress",
			completed: "Completed",
			cancelled: "Cancelled",
		};
		return statusLabels[status];
	};

	const getStatusColor = (status: TaskStatus) => {
		const colors = {
			pending: "#F59E0B",
			"in-progress": "#3B82F6",
			completed: "#10B981",
			cancelled: "#EF4444",
		};
		return colors[status];
	};

	const formatDate = (date: Date) => {
		return date.toLocaleDateString("ru-RU", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const formatTime = (time: Date) => {
		return time.toLocaleTimeString("ru-RU", {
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
			<View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
				<TouchableOpacity
					onPress={() => router.back()}
					className="p-2"
					activeOpacity={0.7}
				>
					<Feather name="arrow-left" size={24} color="#374151" />
				</TouchableOpacity>

				<View className="flex-row">
					{!isEditing ? (
						<>
							<TouchableOpacity
								onPress={() => setIsEditing(true)}
								className="p-2 mr-2"
								activeOpacity={0.7}
							>
								<Feather name="edit-2" size={20} color="#374151" />
							</TouchableOpacity>
							<TouchableOpacity
								onPress={handleDelete}
								className="p-2"
								activeOpacity={0.7}
							>
								<Feather name="trash-2" size={20} color="#EF4444" />
							</TouchableOpacity>
						</>
					) : (
						<View className="flex-row">
							<TouchableOpacity
								onPress={() => {
									setIsEditing(false);

									reset({
										title: task.title,
										description: task.description,
										location: task.location || "",
										executionDate: new Date(task.executionDate),
										executionTime: new Date(
											`2000-01-01T${task.executionTime}:00`
										),
										category: task.category,
										status: task.status,
									});
								}}
								className="px-4 py-2 mr-2"
								activeOpacity={0.7}
							>
								<Text className="text-gray-600 font-medium">Cancel</Text>
							</TouchableOpacity>
							<TouchableOpacity
								onPress={handleSubmit(onSubmit)}
								disabled={updating}
								className={`px-4 py-2 rounded-lg ${
									updating ? "bg-gray-300" : "bg-blue-600"
								}`}
								activeOpacity={0.8}
							>
								<Text
									className={`font-medium ${
										updating ? "text-gray-500" : "text-white"
									}`}
								>
									{updating ? "Saving..." : "Save"}
								</Text>
							</TouchableOpacity>
						</View>
					)}
				</View>
			</View>

			<ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
				<View className="p-6">
					{!isEditing ? (
						<View>
							<View className="flex-row items-center justify-between mb-6">
								<View
									className="px-3 py-1 rounded-full"
									style={{
										backgroundColor: `${getStatusColor(task.status)}20`,
									}}
								>
									<Text
										className="font-medium text-sm"
										style={{ color: getStatusColor(task.status) }}
									>
										{getStatusLabel(task.status)}
									</Text>
								</View>

								<View
									className="px-3 py-1 rounded-full"
									style={{ backgroundColor: `${task.category.color}20` }}
								>
									<Text
										className="font-medium text-sm"
										style={{ color: task.category.color }}
									>
										{task.category.name}
									</Text>
								</View>
							</View>

							<Text className="text-2xl font-bold text-gray-900 mb-4">
								{task.title}
							</Text>

							{task.description && (
								<View className="mb-6">
									<Text className="text-gray-600 text-base leading-relaxed">
										{task.description}
									</Text>
								</View>
							)}

							<View className="bg-white rounded-lg p-4 mb-6">
								<View className="flex-row items-center mb-3">
									<Feather name="calendar" size={20} color="#6B7280" />
									<Text className="text-gray-900 ml-3 font-medium">
										{formatDate(new Date(task.executionDate))}
									</Text>
								</View>
								<View className="flex-row items-center">
									<Feather name="clock" size={20} color="#6B7280" />
									<Text className="text-gray-900 ml-3 font-medium">
										{task.executionTime}
									</Text>
								</View>
							</View>

							{task.location && (
								<View className="bg-white rounded-lg p-4 mb-6">
									<View className="flex-row items-center">
										<Feather name="map-pin" size={20} color="#6B7280" />
										<Text className="text-gray-900 ml-3 font-medium">
											{task.location}
										</Text>
									</View>
								</View>
							)}

							<View className="bg-gray-100 rounded-lg p-4">
								<Text className="text-gray-600 text-sm mb-1">
									Creating: {new Date(task.createdAt).toLocaleString("ru-RU")}
								</Text>
								<Text className="text-gray-600 text-sm">
									Updating: {new Date(task.updatedAt).toLocaleString("ru-RU")}
								</Text>
							</View>
						</View>
					) : (
						<View>
							<View className="mb-6">
								<Text className="text-base font-medium text-gray-900 mb-3">
									Status
								</Text>
								<View className="flex-row flex-wrap">
									{(
										[
											"pending",
											"in-progress",
											"completed",
											"cancelled",
										] as TaskStatus[]
									).map(status => (
										<TouchableOpacity
											key={status}
											onPress={() => setValue("status", status)}
											className={`mr-3 mb-3 px-4 py-2 rounded-full border ${
												watchedStatus === status
													? "border-transparent"
													: "border-gray-200 bg-white"
											}`}
											style={{
												backgroundColor:
													watchedStatus === status
														? getStatusColor(status)
														: "white",
											}}
											activeOpacity={0.8}
										>
											<Text
												className={`font-medium text-sm ${
													watchedStatus === status
														? "text-white"
														: "text-gray-700"
												}`}
											>
												{getStatusLabel(status)}
											</Text>
										</TouchableOpacity>
									))}
								</View>
							</View>

							<View className="mb-6">
								<Text className="text-base font-medium text-gray-900 mb-3">
									Title
								</Text>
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
											{watchedDate ? formatDate(watchedDate) : "Select date"}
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
											{watchedTime ? formatTime(watchedTime) : "Select time"}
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
					)}
				</View>
			</ScrollView>

			{showDatePicker && watchedDate && (
				<DateTimePicker
					value={watchedDate}
					mode="date"
					display={Platform.OS === "ios" ? "spinner" : "default"}
					onChange={onDateChange}
					minimumDate={new Date()}
				/>
			)}

			{showTimePicker && watchedTime && (
				<DateTimePicker
					value={watchedTime}
					mode="time"
					display={Platform.OS === "ios" ? "spinner" : "default"}
					onChange={onTimeChange}
				/>
			)}
		</SafeAreaView>
	);
}
