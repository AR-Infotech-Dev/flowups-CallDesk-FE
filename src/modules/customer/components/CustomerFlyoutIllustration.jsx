import ModuleFlyoutIllustration from "@components/ui/ModuleFlyoutIllustration";
import "./customerFlyout.css";

export default function CustomerFlyoutIllustration() {
  return (
    <ModuleFlyoutIllustration
      eyebrow="CUSTOMER MANAGEMENT"
      image="svg/customer-relationships.svg"
      title={<>Know your customers.<br />Build lasting connections.</>}
      description="Keep contacts, products and service details together in one place."
      caption="Connect. Care. Grow."
    />
  );
}
