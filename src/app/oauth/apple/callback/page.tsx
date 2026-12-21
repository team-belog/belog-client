"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppleLogin } from "@/features/auth/hooks/useAppleLogin";
import { hasPendingInviteCode } from "@/features/group/utils/pendingInviteStorage";

function AppleCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate, error } = useAppleLogin();
  const requested = useRef(false);

  const result = searchParams.get("appleLogin");
  const isSuccess = result === "success";
  const isCancelled = result === "cancelled";

  useEffect(() => {
    if (isCancelled) {
      router.replace("/login");
      return;
    }
    if (!isSuccess || requested.current) return;
    requested.current = true;
    mutate(undefined, {
      onSuccess: ({ onboardingRequired }) => {
        if (onboardingRequired) router.replace("/register/profile");
        else router.replace(hasPendingInviteCode() ? "/group/join" : "/");
      },
    });
  }, [isCancelled, isSuccess, mutate, router]);

  if (isCancelled) return null;

  if (!isSuccess || error) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-[16px]">
        <p>{error?.message ?? "Apple 로그인에 실패했습니다. 다시 시도해 주세요."}</p>
        <Link href="/login">로그인으로 돌아가기</Link>
      </main>
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center">
      로그인 중...
    </main>
  );
}

export default function AppleCallbackPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense>
        <AppleCallback />
      </Suspense>
    </div>
  );
}
