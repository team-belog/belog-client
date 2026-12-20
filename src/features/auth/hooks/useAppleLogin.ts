import { useMutation } from "@tanstack/react-query";
import { saveLoginMethod } from "@/features/auth/utils/loginMethodStorage";
import { track } from "@/lib/amplitude";
import type { ApiError } from "@/lib/apiError";
import { refreshAccessToken } from "@/lib/refresh";

type AppleLoginData = Awaited<ReturnType<typeof refreshAccessToken>>;

export function useAppleLogin() {
  return useMutation<AppleLoginData, ApiError, void>({
    mutationFn: () => refreshAccessToken(),
    onSuccess: () => {
      saveLoginMethod("apple");
      track("Login Completed", { login_method: "apple" });
    },
  });
}
