import { Link } from "react-router-dom";
import { BsEnvelopeCheck } from "react-icons/bs";
import photo from "../../../assets/images/home/write.webp";
import AuthLayout from "../AuthLayout";

interface Props {
  email: string;
  userName: string;
}

/** Hiện sau khi đăng ký: phải xác nhận email thì mới đăng nhập được. */
export default function RegisterDone({ email, userName }: Props) {
  return (
    <AuthLayout
      title="Check your email"
      subtitle={
        <>
          We sent a verification link to <strong>{email}</strong>.
        </>
      }
      image={photo}
      headline="Almost there."
      caption="Verify your email, then sign in and start writing."
    >
      <div className="au-done" role="status">
        <BsEnvelopeCheck aria-hidden="true" />
        <p>
          Open the link to activate your account, then sign in as{" "}
          <strong>{userName}</strong>. If you cannot find the email, look in
          your spam folder.
        </p>
      </div>
      <Link to="/login" className="au-button au-primary">
        Go to sign in
      </Link>
    </AuthLayout>
  );
}
