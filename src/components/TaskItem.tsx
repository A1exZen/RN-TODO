import { Feather } from "@expo/vector-icons";
import React from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { Task } from "../types";

interface TaskItemProps {
	task: Task;
	onToggleComplete: (taskId: string) => void;
	onEdit?: (task: Task) => void;
	onDelete?: (taskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
	task,
	onToggleComplete,
	onEdit,
	onDelete,
}) => {
	const handleDelete = () => {
		Alert.alert("Delete task", "Are you sure you want to delete this task?", [
			{ text: "Cancel", style: "cancel" },
			{
				text: "Delete",
				style: "destructive",
				onPress: () => onDelete?.(task.id),
			},
		]);
	};

	const getStatusColor = () => {
		switch (task.status) {
			case "completed":
				return "text-green-600";
			case "in-progress":
				return "text-blue-600";
			case "cancelled":
				return "text-red-600";
			default:
				return "text-gray-600";
		}
	};

	const formatTime = (timeString: string) => {
		return timeString.slice(0, 5);
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			day: "numeric",
			month: "short",
		});
	};

	return (
		<View className="relative bg-white rounded-2xl p-4 mb-6 shadow-sm">
			<View className="flex-row items-start justify-between">
				<View className="flex-row items-start flex-1">
					<TouchableOpacity
						onPress={() => onToggleComplete(task.id)}
						className="mr-3 mt-1"
						activeOpacity={0.7}
					>
						<View>
							{task.completed ? (
								<Feather name="check" size={20} color="green" />
							) : (
								<Feather name="circle" size={20} color="black" />
							)}
						</View>
					</TouchableOpacity>

					<TouchableOpacity
						onPress={() => (onEdit ? onEdit(task) : null)}
						activeOpacity={0.7}
					>
						<View className="flex-1">
							<Text
								className={`text-base font-semibold mb-1 ${
									task.completed ? " text-gray-500" : "text-gray-900"
								}`}
								style={
									task.completed ? { textDecorationLine: "line-through" } : {}
								}
								numberOfLines={2}
							>
								{task.title}
							</Text>
							<View className="flex-row items-center justify-start gap-4 mt-2">
								<View
									className="px-2 py-1 rounded-full"
									style={{ backgroundColor: `${task.category.color}20` }}
								>
									<Text
										className="text-sm font-medium px-3"
										style={{ color: task.category.color }}
									>
										{task.category.name}
									</Text>
								</View>

								<Text className={`text-sm font-medium ${getStatusColor()}`}>
									{task.status === "pending" && "Pending"}
									{task.status === "in-progress" && "In progress"}
									{task.status === "completed" && "Completed"}
									{task.status === "cancelled" && "Cancelled"}
								</Text>
							</View>
						</View>
					</TouchableOpacity>
				</View>

				<View className="flex-row items-center ml-2">
					{onDelete && (
						<TouchableOpacity
							onPress={handleDelete}
							className="p-2"
							activeOpacity={0.7}
						>
							<Feather name="trash-2" size={16} color="#EF4444" />
						</TouchableOpacity>
					)}
				</View>
			</View>
		</View>
	);
};
