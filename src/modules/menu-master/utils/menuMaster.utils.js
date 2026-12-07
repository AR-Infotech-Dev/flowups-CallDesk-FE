import { menuMasterSchema } from "../data/module.schema";
import { isParentMenu } from "../../../utils/menuTree";

export const getMenuIdentifier = (menu = {}) => menu?.menu_id ?? menu?.menuID ?? menu?.id;

export const normalizeMenuData = (selectedMenu = {}) => ({
  ...menuMasterSchema.form.initialValues,
  ...selectedMenu,
  menu_id: selectedMenu?.menu_id || selectedMenu?.menuID || selectedMenu?.id || null,
  menu_name: selectedMenu?.menu_name || selectedMenu?.menuName || "",
  menuName: selectedMenu?.menuName || selectedMenu?.menu_name || "",
  module_name: selectedMenu?.module_name || selectedMenu?.moduleName || "",
  module_desc: selectedMenu?.module_desc || "",
  module_description: selectedMenu?.module_description || selectedMenu?.module_desc || "",
  is_parent: isParentMenu(selectedMenu),
  parent_id: selectedMenu?.parent_id ?? selectedMenu?.parentID ?? null,
  menu_link: selectedMenu?.menu_link || selectedMenu?.menuLink || "",
  menuLink: selectedMenu?.menuLink || selectedMenu?.menu_link || "",
  parentID: selectedMenu?.parentID || selectedMenu?.parent_id || "",
  icon_name: selectedMenu?.icon_name || selectedMenu?.iconName || "",
  iconName: selectedMenu?.iconName || selectedMenu?.icon_name || "",
  status: selectedMenu?.status || "active",
});

export const buildMenuPayload = (values = {}) => ({
  menu_name: values.menu_name?.trim() || "",
  module_description: values.module_description || "",
  is_parent: Boolean(values.is_parent),
  // Nesting is managed by Save Sequence, avoiding stale parent values on edit.
  module_name: values.is_parent ? null : values.module_name || "",
  menu_link: values.is_parent ? "" : values.menu_link || "",
  table_name: values.is_parent ? "" : values.table_name || "",
  label: values.is_parent ? null : values.label,
  plural_label: values.is_parent ? null : values.plural_label,
  icon_name: values.icon_name || values.iconName || "Folder",
  status: values.status || "active",
});
