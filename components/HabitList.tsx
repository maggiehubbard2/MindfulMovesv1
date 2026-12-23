import CheckCircle from '@/components/ui/CheckCircle';
import { type } from '@/constants/typography';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Swipeable from 'react-native-gesture-handler/Swipeable';

interface Habit {
  id: string;
  name: string;
  description?: string;
  completed: boolean;
}

interface HabitListProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  onRemoveHabit: (id: string) => void;
  onUpdateHabit?: (id: string, name: string, description?: string) => void;
  onReorderHabits?: (reorderedHabits: Habit[]) => void;
  isEditable?: boolean;
}

function HabitItem({
  habit,
  drag,
  isActive,
  colors,
  onToggleHabit,
  onRemoveHabit,
  onUpdateHabit,
  isEditable,
  useScaleDecorator = true,
}: {
  habit: Habit;
  drag: () => void;
  isActive: boolean;
  colors: any;
  onToggleHabit: (id: string) => void;
  onRemoveHabit: (id: string) => void;
  onUpdateHabit?: (id: string, name: string, description?: string) => void;
  isEditable?: boolean;
  useScaleDecorator?: boolean;
}) {
  const renderRightActions = () => {
    return (
      <TouchableOpacity
        style={[styles.deleteAction, { backgroundColor: '#FF3B30' }]}
        onPress={() => onRemoveHabit(habit.id)}
      >
        <Ionicons name="trash" size={24} color="white" />
      </TouchableOpacity>
    );
  };

  const handleEdit = () => {
    if (onUpdateHabit) {
      router.push(`/edithabit?id=${habit.id}`);
    }
  };

  const isCompleted = habit.completed;

  const content = (
    <TouchableOpacity
      onLongPress={isEditable ? drag : undefined}
      activeOpacity={0.7}
      style={[
        styles.habitItem,
        { 
          backgroundColor: colors.card,
        },
        isActive && styles.habitItemActive,
      ]}
    >
      <CheckCircle
        checked={isCompleted}
        onPress={() => onToggleHabit(habit.id)}
      />

      <View style={styles.habitInfo}>
        <View style={styles.habitDetails}>
          <Text 
            style={[
              type.habitName,
              { 
                color: isCompleted ? colors.textMuted : colors.text,
                textDecorationLine: isCompleted ? 'line-through' : 'none',
                textDecorationColor: colors.textMuted,
              }
            ]}
          >
            {habit.name}
          </Text>
          {habit.description && (
            <Text 
              style={[
                type.description,
                { color: colors.textMuted }
              ]}
            >
              {habit.description}
            </Text>
          )}
        </View>
      </View>

      {/* Edit Button */}
      {isEditable && onUpdateHabit && (
        <TouchableOpacity
          style={styles.editButton}
          onPress={handleEdit}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${habit.name}`}
        >
          <Ionicons 
            name="pencil-outline" 
            size={20} 
            color={colors.textMuted}
          />
        </TouchableOpacity>
      )}

      {/* Hamburger icon - visual indicator only, drag works via row long-press */}
      {isEditable && (
        <View style={styles.dragHandle}>
          <Ionicons 
            name="reorder-three-outline" 
            size={24} 
            color={colors.textMuted}
          />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <Swipeable renderRightActions={renderRightActions} enabled={!isActive}>
      {useScaleDecorator ? (
        <ScaleDecorator>{content}</ScaleDecorator>
      ) : (
        content
      )}
    </Swipeable>
  );
}

export default function HabitList({ 
  habits, 
  onToggleHabit, 
  onRemoveHabit,
  onUpdateHabit,
  onReorderHabits,
  isEditable = true,
}: HabitListProps) {
  const { colors } = useTheme();
  // Local state only for immediate UI responsiveness during drag
  // Parent component (habits prop) is the single source of truth for order
  const [data, setData] = useState(habits);
  const isProcessingReorderRef = React.useRef(false);
  const lastReorderedIdsRef = React.useRef<string[] | null>(null);

  // Sync local data from parent, but prevent resetting during reorder operations
  // This prevents the list from snapping back to old order after dragging
  React.useEffect(() => {
    // Check if this update matches our reordered state (by comparing IDs)
    if (lastReorderedIdsRef.current) {
      const currentIds = habits.map(h => h.id);
      const reorderedIds = lastReorderedIdsRef.current;
      
      // If the IDs match (same items, possibly different order), 
      // parent has updated to match our reorder - clear the tracking ref
      if (currentIds.length === reorderedIds.length && 
          currentIds.every(id => reorderedIds.includes(id))) {
        lastReorderedIdsRef.current = null;
        isProcessingReorderRef.current = false;
        // Keep our local reordered state - it already matches
        return;
      }
    }
    
    // Only sync from props if we're not processing a reorder
    if (!isProcessingReorderRef.current) {
      setData(habits);
    }
  }, [habits]);

  // Handle drag end - pass reordered array to parent (single source of truth)
  const handleDragEnd = useCallback(
    ({ data: reorderedData }: { from: number; to: number; data: Habit[] }) => {
      // Update local state immediately for UI responsiveness
      setData(reorderedData);

      if (onReorderHabits) {
        // Store the IDs of the reordered array to match against parent updates
        lastReorderedIdsRef.current = reorderedData.map(h => h.id);
        
        // Mark that we're processing a reorder
        isProcessingReorderRef.current = true;
        
        // Pass the full reordered array to parent (single source of truth)
        onReorderHabits(reorderedData);
        
        // Allow prop sync after parent has had time to update
        // The parent will update habits prop with the new order
        setTimeout(() => {
          isProcessingReorderRef.current = false;
        }, 200);
      }
    },
    [onReorderHabits]
  );


  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<Habit>) => {
      return (
        <HabitItem
          habit={item}
          drag={drag}
          isActive={isActive}
          colors={colors}
          onToggleHabit={onToggleHabit}
          onRemoveHabit={onRemoveHabit}
          onUpdateHabit={onUpdateHabit}
          isEditable={isEditable}
        />
      );
    },
    [colors, onToggleHabit, onRemoveHabit, onUpdateHabit, isEditable]
  );

  if (habits.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="flag" size={64} color={colors.primary} />
        <Text style={[type.dateLine, styles.emptyText, { color: colors.text }]}>
          No habits yet. Add your first habit!
        </Text>
        <View style={{ height: 20 }} />

        <Link href="/addhabit" asChild>
          <TouchableOpacity style={[styles.addFirstButton, { backgroundColor: colors.primary }]}>
            <Ionicons name="add" size={24} color={colors.onAccent} />
            <Text style={[type.rowLabel, { color: colors.onAccent, marginLeft: 8 }]}>Add Your First Habit</Text>
          </TouchableOpacity>
        </Link>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          {isEditable && onReorderHabits ? (
            <DraggableFlatList
              data={data}
              onDragEnd={handleDragEnd}
              keyExtractor={(item: Habit) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.habitList}
              // Allow default long-press behavior on the entire row
              animationConfig={{
                damping: 20,
                mass: 0.5,
                stiffness: 100,
              }}
            />
          ) : (
            <View style={styles.habitList}>
              {habits.map((habit: Habit) => (
                <HabitItem
                  key={habit.id}
                  habit={habit}
                  drag={() => {}}
                  isActive={false}
                  colors={colors}
                  onToggleHabit={onToggleHabit}
                  onRemoveHabit={onRemoveHabit}
                  onUpdateHabit={onUpdateHabit}
                  isEditable={isEditable}
                  useScaleDecorator={false}
                />
              ))}
            </View>
          )}
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  addFirstButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  habitList: {
    paddingBottom: 16,
  },
  habitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 8,
    borderRadius: 18,
    gap: 14,
  },
  habitItemActive: {
    opacity: 0.95,
  },
  dragHandle: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  habitDetails: {
    flex: 1,
    minWidth: 0,
  },
  editButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteAction: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
    width: 80,
    minHeight: 64,
    borderRadius: 18,
    marginBottom: 8,
  },
});
