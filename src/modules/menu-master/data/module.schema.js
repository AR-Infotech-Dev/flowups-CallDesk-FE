import { buildFallbackColumnsFromKeys } from "../../../utils/moduleStructure";
import {
  Accessibility,
  BriefcaseBusiness,
  Building2,
  ContactRound,
  FileText,
  Folder,
  Gauge,
  LayoutGrid,
  Mail,
  Map,
  MenuSquare,
  NotepadText,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Workflow,
} from "lucide-react";
import { z } from "zod";

export const ICONS = {
  Accessibility,
  BriefcaseBusiness,
  Building2,
  ContactRound,
  FileText,
  Folder,
  Gauge,
  LayoutGrid,
  Mail,
  Map,
  MenuSquare,
  NotepadText,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Workflow,
};

const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
];

export const menuMasterSchema = {
  title: "Menu Master",
  description: "Create and manage menus, modules, sidebar routes and dynamic system links.",
  menu_id: 3,
  primaryKey: "menu_id",
  api: {
    list: "/menus",
    delete: "/menus/changestatus",
    create: "/menus/create",
    edit: "/menus",
    definitions: "/system/getDefinations",
    definitionsFallback: "/system/getstructure",
  },

  definitionRequest: {
    menuIDField: "menu_id",
    modelNameField: "model_name",
    modelName: "menu",
  },

  staticJoined: [
    {
      field: "parentID",
      fieldtype: "joined",
      joinedTable: "menu",
      select: "menu_id,menuName",
      primaryKey: "menu_id",
      labelKey: "menuName",
      slug: "",
      options: [],
    },
  ],
  defaultColumns: [
    "menu_name",
    "module_name",
    "menu_link",
    "status",
  ],
  skipFields: [],
  tableCellConfig: [],
  columnMappings: [],
  savedFilters: [],
  form: {
    initialValues: {
      menu_id: null,
      module_name: "",
      menu_name: "",
      module_description: "",
      menu_link: "",
      is_parent: false,
      parent_id: null,
      table_name: null,
      label: null,
      plural_label: null,
      iconName: null,
      menuIndex: null,
      status: "active",
    },
    sections: [
      {
        columns: 3,
        fields: [
          {
            name: "module_name",
            visibleWhen: (values) => !values.is_parent,
            label: "Module Name",
            type: "text",
            placeholder: "Ex: users",
            required: true,
            gridSpan: 4,
          },
          {
            name: "menu_name",
            label: "Menu Name",
            type: "text",
            placeholder: "Ex: Users",
            required: true,
            gridSpan: 4,
          },
          {
            name: "module_description",
            label: "Description",
            type: "text",
            gridSpan: 4,
            placeholder: "Enter description",
          },
          {
            name: "is_parent",
            label: "Parent Menu",
            type: "radio",
            gridSpan: 4,
            options: [
              { label: "Yes", value: true },
              { label: "No", value: false },
            ],
          },
        ],
      },
      {
        columns: 3,
        fields: [
          {
            name: "table_name",
            visibleWhen: (values) => !values.is_parent,
            label: "Table Name",
            type: "text",
            placeholder: "Ex: admin",
            gridSpan: 4,
          },
          {
            name: "label",
            visibleWhen: (values) => !values.is_parent,
            label: "Form Label",
            type: "text",
            placeholder: "Ex: User",
            gridSpan: 4,
          },
          {
            name: "plural_label",
            visibleWhen: (values) => !values.is_parent,
            label: "Plural Label",
            type: "text",
            placeholder: "Ex: Users",
            gridSpan: 4,
          },
        ],
      },
      {
        columns: 1,
        fields: [
          {
            name: "menu_link",
            visibleWhen: (values) => !values.is_parent,
            label: "Menu Link",
            type: "text",
            placeholder: "Ex: users",
            gridSpan: 4,
            required: true
          },
          {
            name: "status",
            label: "Status",
            type: "radio",
            gridSpan: 4,
            options: [
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ],
          },
        ],
      },
      {
        columns: 1,
        fields: [
          {
            name: "icon_name",
            label: "Menu Icon",
            type: "iconPicker",
            gridSpan: 12,
            options: [
              "Gauge",
              "Ticket",
              "MenuSquare",
              "ContactRound",
              "Users",
              "LayoutGrid",
              "Map",
              "Building2",
              "ShieldCheck",
              "FileText",
              "BriefcaseBusiness",
              "Workflow",
              "Sparkles",
              "Mail",
              "NotepadText",
              "Accessibility",
            ],
          },
        ],
      },

    ],
  },

  // validationSchema: z.object({
  //   module_name: z.string().min(1, "Module name is required"),
  //   menu_name: z.string().min(1, "Menu name is required"),
  //   menu_link: z.string().min(1, "Menu link is required"),
  //   table_name: z.string().min(1, "Table name is required"),
  // }),
  validationSchema: z.object({
    is_parent: z.boolean().default(false),
    menu_name: z.string().trim().min(1, "Menu name is required"),
    module_name: z.string().nullish(),
    menu_link: z.string().nullish(),
    table_name: z.string().nullish(),
  }).superRefine((data, context) => {
    if (data.is_parent) return;
    for (const [field, label] of [["module_name", "Module name"], ["menu_link", "Menu link"], ["table_name", "Table name"]]) {
      if (!data[field]?.trim()) context.addIssue({ code: "custom", path: [field], message: `${label} is required` });
    }
  })
};

export const menuMasterFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(
    menuMasterSchema.defaultColumns,
    {
      columnMappings:
        menuMasterSchema.columnMappings,
      tableCellConfig:
        menuMasterSchema.tableCellConfig,
    }
  ),
];
