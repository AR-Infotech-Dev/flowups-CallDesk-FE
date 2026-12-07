import "./moduleFlyoutIllustration.css";
import { moduleIllustrations } from "./moduleIllustrations.config";

export default function ModuleFlyoutIllustration({ moduleKey, ...props }) {
  const { eyebrow, image, title, description, caption } = { ...moduleIllustrations[moduleKey], ...props };
  return (
    <div className="module-flyout-illustration">
      <span className="module-illustration-eyebrow">{eyebrow}</span>
      <img src={`${import.meta.env.BASE_URL}${image}`} alt="" width="320" height="300" />
      <div className="module-illustration-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="module-illustration-caption" aria-hidden="true">
        <span /> {caption}
      </div>
    </div>
  );
}
