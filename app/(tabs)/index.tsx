import { CategoryCard } from "@/src/components/CategoryCard";
import { TaskItem } from "@/src/components/TaskItem";
import { useTasks } from "@/src/hooks/useTasks";
import { TaskCategory } from "@/src/types";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import {
	FlatList,
	RefreshControl,
	ScrollView,
	StatusBar,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
	const {
		tasks,
		categories,
		loading,
		toggleTaskComplete,
		deleteTask,
		refreshData,
		getTodayTasks,
		getTasksByCategory,
	} = useTasks();

	const [selectedCategory, setSelectedCategory] = useState<TaskCategory | null>(
		null
	);
	const [refreshing, setRefreshing] = useState(false);

	const onRefresh = useCallback(async () => {
		setRefreshing(true);
		await refreshData();
		setRefreshing(false);
	}, [refreshData]);

	const getDisplayTasks = () => {
		if (selectedCategory) {
			return getTasksByCategory(selectedCategory.id);
		}
		return getTodayTasks();
	};

	const displayTasks = getDisplayTasks();
	const todayTasks = getTodayTasks();
	const activeTasks = displayTasks.filter(task => !task.completed);

	const handleCategoryPress = (category: TaskCategory) => {
		setSelectedCategory(selectedCategory?.id === category.id ? null : category);
	};

	const handleTaskEdit = (task: any) => {
		router.push({
			pathname: "/task/[id]",
			params: { id: task.id },
		});
	};
	const handleAddTask = () => {
		router.push("/create-task");
	};

	if (loading) {
		return (
			<SafeAreaView
				className="flex-1 bg-gray-50"
				edges={["top", "left", "right"]}
			>
				<View className="flex-1 items-center justify-center">
					<Text className="text-gray-500">Loading...</Text>
				</View>
			</SafeAreaView>
		);
	}
	return (
		<SafeAreaView
			className="flex-1 bg-gray-50"
			edges={["top", "left", "right"]}
		>
			<StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
			<ScrollView
				className="flex-1"
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
						colors={["#3B82F6"]}
					/>
				}
				showsVerticalScrollIndicator={false}
			>
				{/* Header */}
				<View className="px-6 pt-4 pb-2">
					<View className="flex-row items-center justify-between mb-6">
						<View className="">
							<Text className="text-3xl font-bold">Todos</Text>
							<Text>
								{new Date().toLocaleDateString("en-US", {
									weekday: "long",
									day: "numeric",
									month: "long",
								})}
							</Text>
						</View>

						<View className="flex-row">
							<TouchableOpacity className="p-2 mr-2" activeOpacity={0.7}>
								<Feather name="search" size={24} color="#6B7280" />
							</TouchableOpacity>
							<TouchableOpacity className="p-2" activeOpacity={0.7}>
								<Feather name="bell" size={24} color="#6B7280" />
							</TouchableOpacity>
						</View>
					</View>

					{/* Statistics */}
					<View className="bg-white rounded-2xl p-4 mb-6 shadow-sm">
						<View className="flex-row justify-between mx-3">
							<View className="items-center">
								<Text className="text-2xl font-bold text-blue-600">
									{todayTasks.length}
								</Text>
								<Text className="text-sm text-gray-600 mt-1">Today</Text>
							</View>
							<View className="items-center">
								<Text className="text-2xl font-bold text-green-600">
									{todayTasks.filter(t => t.completed).length}
								</Text>
								<Text className="text-sm text-gray-600 mt-1">Completed</Text>
							</View>
							<View className="items-center">
								<Text className="text-2xl font-bold text-orange-600">
									{activeTasks.length}
								</Text>
								<Text className="text-sm text-gray-600 mt-1">Active</Text>
							</View>
						</View>
					</View>
				</View>

				{/* Categories */}
				<View className="mb-6">
					<Text className="uppercase text-md font-semibold text-light-gray px-6 mb-4">
						Categories
					</Text>
					<FlatList
						data={categories}
						horizontal
						showsHorizontalScrollIndicator={false}
						contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
						renderItem={({ item }) => (
							<CategoryCard
								category={item}
								onPress={handleCategoryPress}
								isSelected={selectedCategory?.id === item.id}
							/>
						)}
						keyExtractor={item => item.id}
					/>
				</View>

				<View className="mb-4 px-6">
					<View className="flex-row items-center justify-between">
						<Text className="uppercase text-lg font-semibold text-light-gray">
							{selectedCategory
								? `${selectedCategory.name.toUpperCase()} TASKS`
								: "TODAY'S TASKS"}
						</Text>
						{selectedCategory && (
							<TouchableOpacity
								onPress={() => setSelectedCategory(null)}
								className="px-3 py-1 bg-gray-200 rounded-full"
							>
								<Text className="text-sm text-gray-600">Clear</Text>
							</TouchableOpacity>
						)}
					</View>
				</View>

				{/* Tasks */}
				<View className="px-6 pb-20">
					{displayTasks.length > 0 ? (
						displayTasks.map(task => (
							<TaskItem
								key={task.id}
								task={task}
								onToggleComplete={toggleTaskComplete}
								onEdit={handleTaskEdit}
								onDelete={deleteTask}
							/>
						))
					) : (
						<View className="items-center py-12">
							<Feather name="check-circle" size={64} color="#E5E7EB" />
							<Text className="text-lg font-medium text-gray-500 mt-4 mb-2">
								{selectedCategory
									? `No tasks for ${selectedCategory.name.toUpperCase()}`
									: "No tasks for today"}
							</Text>
							<Text className="text-gray-400 text-center">
								{selectedCategory
									? "Try to add some tasks"
									: "Good work! All tasks are done"}
							</Text>
						</View>
					)}
				</View>
			</ScrollView>

			<TouchableOpacity
				onPress={handleAddTask}
				className="absolute bottom-6 right-6 w-14 h-14 bg-blue-600 rounded-full items-center justify-center shadow-lg"
				activeOpacity={0.8}
				style={{
					shadowColor: "#3B82F6",
					shadowOffset: { width: 0, height: 4 },
					shadowOpacity: 0.3,
					shadowRadius: 8,
					elevation: 8,
				}}
			>
				<Feather name="plus" size={24} color="white" />
			</TouchableOpacity>
		</SafeAreaView>
	);
}
