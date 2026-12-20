import AppleAuthButton from "@/features/auth/components/shared/AppleAuthButton";
import GoogleAuthButton from "@/features/auth/components/shared/GoogleAuthButton";

export default function SocialAuthButtons() {
  return (
    <div className="flex w-full flex-col gap-[15px] px-4 pb-[17px] pt-[28px]">
      <GoogleAuthButton />
      <AppleAuthButton />
    </div>
  );
}
