/**
 * Tasks Screen
 *
 * PURPOSE: Manage your shared task list with your partner!
 * - View tasks organized by category
 * - Check off completed tasks (increases pet happiness!)
 * - Add new tasks with a category
 *
 * HOW IT CONNECTS:
 * - Uses usePetState hook to read/write tasks
 * - Completing a task adds 5 happiness points to the pet
 * - Completed tasks appear in the "Us" screen activity feed
 */

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useState } from 'react';
import Colors from '../../constants/Colors';
import { usePetState } from '../../hooks/usePetState';
import { TaskCategory, Task, CATEGORY_COLORS } from '../../types';

// All category options
const CATEGORIES: TaskCategory[] = ['Chore', 'Connection', 'Care', 'Fun'];

export default function TasksScreen() {
  const { isLoading, getTasksByCategory, addTask, toggleTask } = usePetState();

  // State for adding new tasks
  const [newTaskText, setNewTaskText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory>('Connection');
  const [showAddSection, setShowAddSection] = useState(false);

  // Handle adding a new task
  const handleAddTask = () => {
    if (newTaskText.trim()) {
      addTask(newTaskText.trim(), selectedCategory);
      setNewTaskText('');
      setShowAddSection(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const tasksByCategory = getTasksByCategory();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header with Add Button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Our Tasks</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddSection(!showAddSection)}
        >
          <Text style={styles.addButtonText}>{showAddSection ? '✕' : '+'}</Text>
        </TouchableOpacity>
      </View>

      {/* Add Task Section (collapsible) */}
      {showAddSection && (
        <View style={styles.addSection}>
          <TextInput
            style={styles.textInput}
            placeholder="What do you want to do together?"
            placeholderTextColor={Colors.text + '80'}
            value={newTaskText}
            onChangeText={setNewTaskText}
            onSubmitEditing={handleAddTask}
            returnKeyType="done"
          />

          {/* Category Selector */}
          <View style={styles.categorySelector}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  selectedCategory === cat && {
                    backgroundColor: CATEGORY_COLORS[cat],
                  },
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === cat && styles.categoryChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Add Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              !newTaskText.trim() && styles.submitButtonDisabled,
            ]}
            onPress={handleAddTask}
            disabled={!newTaskText.trim()}
          >
            <Text style={styles.submitButtonText}>Add Task</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Task List by Category */}
      <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
        {CATEGORIES.map((category) => {
          const tasks = tasksByCategory[category];
          if (tasks.length === 0) return null;

          return (
            <View key={category} style={styles.categorySection}>
              {/* Category Header */}
              <View style={styles.categoryHeader}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: CATEGORY_COLORS[category] },
                  ]}
                />
                <Text style={styles.categoryTitle}>{category}</Text>
                <Text style={styles.categoryCount}>
                  {tasks.filter((t) => t.completed).length}/{tasks.length}
                </Text>
              </View>

              {/* Tasks in this category */}
              <View style={styles.taskCards}>
                {tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => toggleTask(task.id)}
                  />
                ))}
              </View>
            </View>
          );
        })}

        {/* Bottom padding for scroll */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/**
 * Individual Task Item Component
 * Separated for cleaner code
 */
function TaskItem({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.taskItem, task.completed && styles.taskItemCompleted]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      {/* Checkbox */}
      <View style={[styles.checkbox, task.completed && styles.checkboxChecked]}>
        {task.completed && <Text style={styles.checkmark}>✓</Text>}
      </View>

      {/* Task Text */}
      <Text style={[styles.taskText, task.completed && styles.taskTextCompleted]}>
        {task.title}
      </Text>

      {/* Category Badge */}
      <View
        style={[
          styles.categoryBadge,
          { backgroundColor: CATEGORY_COLORS[task.category] + '40' },
        ]}
      >
        <Text style={[styles.categoryBadgeText, { color: CATEGORY_COLORS[task.category] }]}>
          {task.category.slice(0, 2)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Loading
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Main container
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    fontSize: 24,
    color: Colors.white,
    fontWeight: '600',
  },

  // Add task section
  addSection: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  textInput: {
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 16,
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
  },
  categoryChipText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: Colors.white,
  },
  submitButton: {
    backgroundColor: Colors.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },

  // Task list
  taskList: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Category sections
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  categoryCount: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.5,
  },

  // Task cards
  taskCards: {
    gap: 8,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  taskItemCompleted: {
    opacity: 0.6,
  },

  // Checkbox
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Task text
  taskText: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
  },

  // Category badge
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
