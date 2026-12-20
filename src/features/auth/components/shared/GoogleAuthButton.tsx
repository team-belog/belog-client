"use client";

import Image from "next/image";
import Button from "@/components/ui/Button";
import { getGoogleAuthUrl } from "@/constants/google";

export default function GoogleAuthButton() {
  const handleGoogleLogin = () => {
    window.location.href = getGoogleAuthUrl();
  };

  return (
    <Button
      bare
      variant="tertiary"
      onClick={handleGoogleLogin}
      className="w-full gap-[10px]"
    >
      <Image
        src="/icons/auth/google-logo.svg"
        alt="Google Icon"
        width={24}
        height={24}
      />
      Google로 계속하기
    </Button>
  );
}
