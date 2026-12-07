import ModuleFlyoutIllustration from "@components/ui/ModuleFlyoutIllustration";
import { X } from "lucide-react";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import { useUserForm } from "../hooks/useUserForm";
import { usersModuleSchema } from "../data/module.schema";

function UserForm({ isOpen, onClose, selectedUser, onAfterSave, menu_id }) {


  const {
    loading,
    fetchingUser,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useUserForm({ isOpen, onClose, selectedUser, onAfterSave });


  return (
    <FlyoutPanel
        illustration={<ModuleFlyoutIllustration moduleKey="users" />}
      isOpen={isOpen}
      loading={fetchingUser}
      onClose={handleClose}
      title={selectedUser ? "Edit User" : "Create User"}
      panelClassName="module-illustrated-standard"
      closeButton={
        <button className="flyout-close" onClick={handleClose} aria-label="Close panel">
          <X size={18} />
        </button>
      }
      footer={
        <ActionButton
          className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
          disabled={loading}
          variant="flyoutPrimary"
          onClick={handleSave}
        >
          {loading || fetchingUser ? <Spinner /> : null} Save
        </ActionButton>
      }
    >
      <div className="flyout-form-shell px-4 py-3">
        <div className="ws-main-container">
          <DynamicModuleForm
            sections={usersModuleSchema.form.sections}
            values={formData}
            onChange={handleChange}
            errors={errors}
            menuId={menu_id}
          />
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default UserForm;
