import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";

interface Props {
  disabled: boolean;
  onError: (message: string) => void;
}

/** Chuyển sang Auth0. Khi quay lại, App.tsx nhận kết quả và hoàn tất đăng nhập. */
export default function GoogleButton({ disabled, onError }: Props) {
  const { loginWithRedirect } = useAuth0();
  const [opening, setOpening] = useState(false);

  const open = async () => {
    setOpening(true);
    try {
      await loginWithRedirect();
    } catch {
      setOpening(false);
      onError("Could not open Google sign-in. Try again.");
    }
  };

  return (
    <>
      <button
        type="button"
        className="au-button au-google"
        disabled={disabled || opening}
        onClick={() => void open()}
      >
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"
          />
          <path
            fill="#4285F4"
            d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 32 47 24.500z"
          />
          <path
            fill="#FBBC05"
            d="M10.500 28.600A14.500 14.500 0 0 1 9.800 24c0-1.600.3-3.200.8-4.600l-8-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"
          />
        </svg>
        {opening ? "Opening Google..." : "Continue with Google"}
      </button>
      <p className="au-or">or</p>
    </>
  );
}
