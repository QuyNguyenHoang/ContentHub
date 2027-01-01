import { BsExclamationTriangle } from "react-icons/bs";
import Button from "./Button";

interface Props {
  text: string;
  onRetry: () => void;
}

export default function ErrorState({ text, onRetry }: Props) {
  return (
    <div className="ad-state is-error" role="alert">
      <BsExclamationTriangle aria-hidden />
      <strong>{text}</strong>
      <p>Check your connection, then try again.</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
