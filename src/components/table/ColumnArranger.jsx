import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import FlyoutPanel from "../ui/FlyoutPanel";
import ActionButton from "../ui/ActionButton";

function isLockedColumn(column) {
  return column?.checkbox || column?.className === "icon-col";
}

function SortableColumnRow({ column, checked, disabled = false, onToggle }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.key,
    disabled: !checked,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : "auto",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`column-arranger-row ${checked ? "is-selected" : "is-hidden"} ${isDragging ? "is-dragging" : ""}`}
    >
      <span className="column-arranger-grip" {...attributes} {...listeners} aria-label={`Reorder ${column.label}`}>
        {checked ? <GripVertical size={12} /> : null}
      </span>
      <label className="column-arranger-label">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onToggle(column.key, event.target.checked)}
        />
        <span>{column.label}</span>
      </label>
    </div>
  );
}

function StaticColumnRow({ column, onToggle }) {
  return (
    <div className="column-arranger-row is-hidden">
      <span className="column-arranger-grip" />
      <label className="column-arranger-label">
        <input
          type="checkbox"
          checked={false}
          onChange={(event) => onToggle(column.key, event.target.checked)}
        />
        <span>{column.label}</span>
      </label>
    </div>
  );
}

function ColumnArranger({
  setIsColumnMenuOpen,
  isColumnMenuOpen,
  columns = [],
  visibleColumnKeys = [],
  onApplyColumnKeys,
}) {
  const [draftSelectedKeys, setDraftSelectedKeys] = useState([]);
  const dialogRef = useRef(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const manageableColumns = useMemo(
    () => columns.filter((column) => column && !isLockedColumn(column)),
    [columns]
  );

  const manageableKeySet = useMemo(
    () => new Set(manageableColumns.map((column) => column.key)),
    [manageableColumns]
  );

  const alwaysVisibleKeySet = useMemo(
    () => new Set(manageableColumns.filter((column) => column.isAlwaysVisible).map((column) => column.key)),
    [manageableColumns]
  );

  useEffect(() => {
    if (!isColumnMenuOpen) {
      return;
    }

    const selectedKeys = visibleColumnKeys.filter((key) => manageableKeySet.has(key));
    const missingAlwaysVisibleKeys = [...alwaysVisibleKeySet].filter((key) => !selectedKeys.includes(key));
    setDraftSelectedKeys([...selectedKeys, ...missingAlwaysVisibleKeys]);
  }, [alwaysVisibleKeySet, isColumnMenuOpen, manageableKeySet, visibleColumnKeys]);

  const selectedColumns = useMemo(
    () =>
      draftSelectedKeys
        .map((key) => manageableColumns.find((column) => column.key === key))
        .filter(Boolean),
    [draftSelectedKeys, manageableColumns]
  );

  const hiddenColumns = useMemo(
    () => manageableColumns.filter((column) => !draftSelectedKeys.includes(column.key)),
    [draftSelectedKeys, manageableColumns]
  );

  useEffect(() => {
    if (!isColumnMenuOpen) return;
    const previousFocus = document.activeElement;
    dialogRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsColumnMenuOpen(false);
      if (event.key !== "Tab") return;
      const elements = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')];
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [isColumnMenuOpen, setIsColumnMenuOpen]);

  const handleToggleColumn = (columnKey, checked) => {
    if (alwaysVisibleKeySet.has(columnKey)) {
      return;
    }

    setDraftSelectedKeys((current) => {
      if (checked) {
        return current.includes(columnKey) ? current : [...current, columnKey];
      }

      return current.filter((key) => key !== columnKey);
    });
  };

  // Reorders only the checked columns. Unchecked columns always remain below.
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    setDraftSelectedKeys((current) => {
      const oldIndex = current.indexOf(active.id);
      const newIndex = current.indexOf(over.id);

      if (oldIndex === -1 || newIndex === -1) {
        return current;
      }

      return arrayMove(current, oldIndex, newIndex);
    });
  };

  const handleCancel = () => {
    setIsColumnMenuOpen(false);
  };

  const handleApply = () => {
    const lockedKeys = columns.filter(isLockedColumn).map((column) => column.key);
    onApplyColumnKeys?.([...lockedKeys, ...draftSelectedKeys]);
    setIsColumnMenuOpen(false);
  };

  return createPortal(
    <div className="column-arranger-root" ref={dialogRef} tabIndex={-1} role={isColumnMenuOpen ? "dialog" : undefined} aria-modal={isColumnMenuOpen || undefined} aria-label="Manage Columns">
      <FlyoutPanel
        isOpen={isColumnMenuOpen}
        onClose={handleCancel}
        title="Manage Columns"
        // subtitle="Select columns and drag to reorder."
        panelClassName="column-arranger-flyout !w-[240px] "
        closeButton={<button type="button" className="flyout-close" aria-label="Close column arranger" onClick={handleCancel}><X size={18} /></button>}
        footer={
          <div className="flex w-full items-center justify-end gap-3">
            <ActionButton type="button" variant="flyoutSecondary" onClick={handleCancel}>Cancel</ActionButton>
            <ActionButton type="button" variant="flyoutPrimary" onClick={handleApply}>Apply</ActionButton>
          </div>
        }
      >
        <div className="column-arranger-list">
          <section className="column-arranger-section" aria-label="Selected columns">
            <h3 className="column-arranger-section-title">Selected Columns <span>{selectedColumns.length}</span></h3>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={draftSelectedKeys} strategy={verticalListSortingStrategy}>
                {selectedColumns.map((column) => (
                  <SortableColumnRow
                    key={column.key}
                    column={column}
                    checked
                    disabled={alwaysVisibleKeySet.has(column.key)}
                    onToggle={handleToggleColumn}
                  />
                ))}
              </SortableContext>
            </DndContext>
            {!selectedColumns.length && <p className="table-column-picker-empty">No columns selected.</p>}
          </section>
          <section className="column-arranger-section" aria-label="Available columns">
            <h3 className="column-arranger-section-title">Available Columns <span>{hiddenColumns.length}</span></h3>
            {hiddenColumns.map((column) => (
              <StaticColumnRow key={column.key} column={column} onToggle={handleToggleColumn} />
            ))}
            {!hiddenColumns.length && <p className="table-column-picker-empty">All columns are selected.</p>}
          </section>
        </div>
      </FlyoutPanel>
    </div>,
    document.body
  );
}

export default ColumnArranger;
