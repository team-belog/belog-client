let sdkPromise: Promise<typeof kakao.maps> | null = null;

export function loadKakaoMaps(): Promise<typeof kakao.maps> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("브라우저에서만 지도를 사용할 수 있어요."));
  }
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise<typeof kakao.maps>((resolve, reject) => {
    const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
    if (!key) {
      reject(new Error("카카오맵 설정을 확인해 주세요."));
      return;
    }

    const script = document.createElement("script");
    let settled = false;
    const timeout = window.setTimeout(fail, 15_000);

    function cleanup() {
      window.clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
    }

    function fail() {
      if (settled) return;
      settled = true;
      cleanup();
      script.remove();
      reject(new Error("카카오맵을 불러오지 못했어요. 다시 시도해 주세요."));
    }

    function initialize() {
      if (settled) return;
      const maps = window.kakao?.maps;
      if (!maps) return fail();
      try {
        maps.load(() => {
          if (settled) return;
          if (!maps.services) return fail();
          settled = true;
          cleanup();
          resolve(maps);
        });
      } catch {
        fail();
      }
    }

    if (window.kakao?.maps) {
      initialize();
      return;
    }

    script.id = "kakao-maps-sdk";
    script.async = true;
    script.onload = initialize;
    script.onerror = fail;
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false&libraries=services`;
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    sdkPromise = null;
    throw error;
  });

  return sdkPromise;
}
