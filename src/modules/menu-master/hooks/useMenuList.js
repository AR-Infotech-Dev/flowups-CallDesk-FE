import { useMemo, useState } from "react";
import { KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { buildMenuTree, moveMenu } from "../../../utils/menuTree";

export const useMenuList = ({ rows, canSort, onSortChange }) => {
  const [collapsed, setCollapsed] = useState({});
  const tree = useMemo(() => buildMenuTree(rows), [rows]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const toggleMenu = (id) => setCollapsed((current) => ({ ...current, [id]: !current[id] }));
  const moveToRoot = (id) => {
    if (!canSort) return;
    const next = moveMenu(rows, id, "0", true);
    if (next !== rows) onSortChange?.(next);
  };
  const handleDragEnd = ({ active, over }) => {
    if (!canSort || !over) return;
    const group = String(over.id).startsWith("group:");
    const target = group ? String(over.id).slice(6) : String(over.id);
    const next = moveMenu(rows, active.id, target, group);
    if (next !== rows) {
      onSortChange?.(next);
      if (group) setCollapsed((current) => ({ ...current, [target]: false }));
    }
  };
  return { tree, collapsed, sensors, toggleMenu, moveToRoot, handleDragEnd };
};
