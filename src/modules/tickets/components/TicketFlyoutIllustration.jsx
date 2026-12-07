import "./ticketFlyout.css";
import ModuleFlyoutIllustration from "@components/ui/ModuleFlyoutIllustration";

export default function TicketFlyoutIllustration() {
  return (
    <ModuleFlyoutIllustration
      eyebrow="TICKET MANAGEMENT"
      image="svg/ticket-support.svg"
      title={<>Every ticket.<br />A step closer to resolved.</>}
      description="Keep customer details, conversations and progress together."
      caption="Connect. Track. Resolve."
    />
  );
}
