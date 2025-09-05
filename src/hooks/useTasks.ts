import { useCallback, useEffect, useState } from "react";
import { TaskStorage } from "../storage/taskStorage";
import { CreateTaskInput, Task, TaskCategory, TaskStatus } from "../types";

export const useTasks = () => {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [categories, setCategories] = useState<TaskCategory[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const loadData = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const [tasksData, categoriesData] = await Promise.all([
				TaskStorage.getTasks(),
				TaskStorage.getCategoriesWithCount()
			]);

			setTasks(tasksData);
			setCategories(categoriesData);
		} catch (err) {
			setError('Error loading data');
			console.error('Error loading data:', err);
		} finally {
			setLoading(false);
		}
	}, []);

	const addTask = useCallback(async (taskData: CreateTaskInput) => {
		try {
			const newTask = await TaskStorage.addTask({
				...taskData,
				completed: false,
				status: 'pending' as TaskStatus,
			});

			setTasks(prev => [...prev, newTask]);

			const updatedCategories = await TaskStorage.getCategoriesWithCount();
			setCategories(updatedCategories);

			return newTask;
		} catch (err) {
			setError('Error saving task');
			throw err;
		}
	}, []);

	const updateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
		try {
			await TaskStorage.updateTask(taskId, updates);

			setTasks(prev =>
				prev.map(task =>
					task.id === taskId
						? { ...task, ...updates, updatedAt: new Date().toISOString() }
						: task
				)
			);

			if (updates.status || updates.completed !== undefined) {
				const updatedCategories = await TaskStorage.getCategoriesWithCount();
				setCategories(updatedCategories);
			}
		} catch (err) {
			setError('Error updating task');
			throw err;
		}
	}, []);

	const deleteTask = useCallback(async (taskId: string) => {
		try {
			await TaskStorage.deleteTask(taskId);
			setTasks(prev => prev.filter(task => task.id !== taskId));

			const updatedCategories = await TaskStorage.getCategoriesWithCount();
			setCategories(updatedCategories);
		} catch (err) {
			setError('Error deleting task');
			throw err;
		}
	}, []);

	const toggleTaskComplete = useCallback(async (taskId: string) => {
		const task = tasks.find(t => t.id === taskId);
		if (task) {
			const newStatus: TaskStatus = task.completed ? 'pending' : 'completed';
			await updateTask(taskId, {
				completed: !task.completed,
				status: newStatus
			});
		}
	}, [tasks, updateTask]);

	const getTasksByCategory = useCallback((categoryId: string) => {
		return tasks.filter(task => task.category.id === categoryId);
	}, [tasks]);

	const getTodayTasks = useCallback(() => {
		const today = new Date().toISOString().split('T')[0];
		return tasks.filter(task => task.executionDate.startsWith(today));
	}, [tasks]);

	const getActiveTasks = useCallback(() => {
		return tasks.filter(task =>
			task.status !== 'completed' && task.status !== 'cancelled'
		);
	}, [tasks]);

	useEffect(() => {
		loadData();
	}, [loadData]);

	return {
		tasks,
		categories,
		loading,
		error,
		addTask,
		updateTask,
		deleteTask,
		toggleTaskComplete,
		getTasksByCategory,
		getTodayTasks,
		getActiveTasks,
		refreshData: loadData,
	};
}