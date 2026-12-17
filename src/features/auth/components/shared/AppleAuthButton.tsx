"use client";

import Image from "next/image";
import Button from "@/components/ui/Button";

export default function AppleAuthButton() {
  const handleAppleLogin = () => {};

  return (
    <Button
      bare
      variant="tertiary"
      onClick={handleAppleLogin}
      className="w-full gap-[15px]"
    >
      <Image src="/icons/auth/apple-logo.png" alt="" width={26} height={26} />
      Apple로 계속하기
    </Button>
  );
}
