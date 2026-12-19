import Image from "next/image";
import Button from "@/components/ui/Button";
import { ENDPOINTS } from "@/constants/endpoints";

const APPLE_LOGIN_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}${ENDPOINTS.auth.appleWebStart}`;

export default function AppleAuthButton() {
  return (
    <form method="post" action={APPLE_LOGIN_URL} className="w-full">
      <Button
        bare
        type="submit"
        variant="tertiary"
        className="w-full gap-[15px]"
      >
        <Image src="/icons/auth/apple-logo.png" alt="" width={26} height={26} />
        Apple로 계속하기
      </Button>
    </form>
  );
}
