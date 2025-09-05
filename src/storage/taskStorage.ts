import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskCategory } from "../types";

const TASKS_KEY = 'tasks';
const CATEGORIES_KEY = 'category';

const DEFAULT_CATEGORIES: TaskCategory[] = [
	{
		id: '1',
		name: 'Personal',
		color: '#FF6B9D',
	},
	{
		id: '2',
		name: 'Work',
		color: '#4ECDC4',
	}
]

export const TaskStorage = {
	async getTasks(): Promise<Task[]> {
		try {
			const tasks = await AsyncStorage.getItem(TASKS_KEY);
			return tasks ? JSON.parse(tasks) : [];
		} catch (error) {
			console.error('Error getting tasks:', error);
			return [];
		}
	},

	async saveTasks(tasks: Task[]): Promise<void> {
		try {
			await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
		} catch (error) {
			console.error('Error saving tasks:', error);
		}
	},

	async addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
		try {
			const tasks = await this.getTasks();
			const newTask: Task = {
				...task,
				id: Date.now().toString(),
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};
			tasks.push(newTask);
			await this.saveTasks(tasks);
			return newTask;
		} catch (error) {
			console.error('Error adding task:', error);
			throw error;
		}
	},

	async updateTask(taskId: string, updates: Partial<Task>): Promise<void> {
		try {
			const tasks = await this.getTasks();
			const taskIndex = tasks.findIndex(task => task.id === taskId);

			if (taskIndex !== -1) {
				tasks[taskIndex] = {
					...tasks[taskIndex],
					...updates,
					updatedAt: new Date().toISOString(),
				};
				await this.saveTasks(tasks);
			}
		} catch (error) {
			console.error('Error updating task:', error);
		}
	},

	async deleteTask(taskId: string): Promise<void> {
		try {
			const tasks = await this.getTasks();
			const filteredTasks = tasks.filter(task => task.id !== taskId);
			await this.saveTasks(filteredTasks);
		} catch (error) {
			console.error('Error deleting task:', error);
		}
	},

	async getCategories(): Promise<TaskCategory[]> {
		try {
			const categoriesJson = await AsyncStorage.getItem(CATEGORIES_KEY);
			const categories = categoriesJson ? JSON.parse(categoriesJson) : DEFAULT_CATEGORIES;

			if (!categoriesJson) {
				await this.saveCategories(DEFAULT_CATEGORIES);
			}

			return categories;
		} catch (error) {
			console.error('Error getting categories:', error);
			return DEFAULT_CATEGORIES;
		}
	},

	async saveCategories(categories: TaskCategory[]): Promise<void> {
		try {
			await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
		} catch (error) {
			console.error('Error saving categories:', error);
		}
	},

	async getCategoriesWithCount(): Promise<TaskCategory[]> {
		try {
			const [categories, tasks] = await Promise.all([
				this.getCategories(),
				this.getTasks()
			]);

			return categories.map(category => ({
				...category,
				count: tasks.filter(task =>
					task.category.id === category.id &&
					task.status !== 'completed' &&
					task.status !== 'cancelled'
				).length
			}));
		} catch (error) {
			console.error('Error getting categories with count:', error);
			return DEFAULT_CATEGORIES;
		}
	}
}