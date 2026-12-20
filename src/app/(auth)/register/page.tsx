import BackHeader from "@/components/layout/BackHeader";
import Divider from "@/components/layout/Divider";
import AuthIntro from "@/features/auth/components/shared/AuthIntro";
import BelogLogo from "@/features/auth/components/shared/BelogLogo";
import SocialAuthButtons from "@/features/auth/components/shared/SocialAuthButtons";
import LoginPrompt from "@/features/auth/components/shared/LoginPrompt";

export default function RegisterPage() {
  return (
    <main className="flex flex-1 flex-col items-center pb-[35px] pt-[60px]">
      <BackHeader title="회원가입" />
      <Divider />
      <div className="flex flex-1 flex-col items-center justify-center gap-[30px]">
        <BelogLogo />
        <AuthIntro />
      </div>
      <SocialAuthButtons />
      <LoginPrompt />
    </main>
  );
}
