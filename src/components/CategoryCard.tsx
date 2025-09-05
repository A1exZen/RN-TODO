import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { TaskCategory } from "../types";

interface CategoryCardProps {
	category: TaskCategory;
	onPress: (category: TaskCategory) => void;
	isSelected?: boolean;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
	category,
	onPress,
	isSelected = false,
}) => {
	return (
		<TouchableOpacity
			onPress={() => onPress(category)}
			activeOpacity={0.8}
			className={`p-4 rounded-2xl mr-4 min-w-[120px] ${
				isSelected ? "transform scale-105" : ""
			}`}
			style={{
				minWidth: 80,
				backgroundColor: `${category.color}15`,
				borderWidth: 1,
				borderColor: isSelected ? `${category.color}` : `${category.color}40`,
			}}
		>
			<View className="items-start">
				<Text
					className="text-sm font-medium text-gray-500 mb-1"
					style={{
						fontSize: 12,
						lineHeight: 10,
					}}
				>
					{category.count || 0} tasks
				</Text>
				<Text
					className="text-lg font-semibold text-gray-900 mb-3"
					style={{ lineHeight: 20 }}
				>
					{category.name}
				</Text>
			</View>
		</TouchableOpacity>
	);
};
