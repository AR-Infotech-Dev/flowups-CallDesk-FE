import ModuleFlyoutIllustration from "@components/ui/ModuleFlyoutIllustration";
import { X } from "lucide-react";
import FlyoutPanel from "../../../components/ui/FlyoutPanel";
import ActionButton from "../../../components/ui/ActionButton";
import Spinner from "../../../components/ui/Spinner";
import DynamicModuleForm from "../../../components/ui/DynamicModuleForm";
import { menuMasterSchema } from "../data/module.schema";
import { useMenuForm } from "../hooks/useMenuForm";

function MenuForm({ isOpen, onClose, selectedMenu, onAfterSave, menu_id: permissionMenuId }) {
  const {
    loading,
    fetchingMenu,
    formData,
    errors,
    handleChange,
    handleSave,
    handleClose,
  } = useMenuForm({ isOpen, onClose, selectedMenu, onAfterSave });



  return (
    <FlyoutPanel
        illustration={<ModuleFlyoutIllustration moduleKey="menus" />}
      isOpen={isOpen}
      loading={fetchingMenu}
      onClose={handleClose}
      title={selectedMenu ? "Edit Menu" : "Create Menu"}
      panelClassName="module-illustrated-compact"
      closeButton={
        <button className="flyout-close" onClick={handleClose}>
          <X size={18} />
        </button>
      }
      footer={
        <ActionButton
          disabled={loading || fetchingMenu}
          variant="flyoutPrimary"
          onClick={handleSave}
        >
          {loading || fetchingMenu ? <Spinner /> : null}
          Save
        </ActionButton>
      }
    >
      <div className="flyout-form-shell">
        <div className="ws-main-container">
          
            <div className="rounded-xl bg-white px-4 py-3">
              <DynamicModuleForm
                sections={menuMasterSchema.form.sections}
                values={formData}
                onChange={handleChange}
                errors={errors}
                menuId={permissionMenuId}
              />
            </div>
          
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default MenuForm;
