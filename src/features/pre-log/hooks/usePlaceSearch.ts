import { useEffect, useRef, useState } from "react";
import { APILoadingStatus, useApiLoadingStatus } from "@vis.gl/react-google-maps";

import type { PlaceSuggestion } from "@/features/pre-log/types";

const LOCATION_WAIT_MS = 1_000;
const LOCATION_BIAS_RADIUS_METERS = 10_000;

type SearchState = {
  query: string;
  status: "idle" | "loading" | "success" | "error";
  places: PlaceSuggestion[];
};

function requestSearchLocation(onLocation: (center: google.maps.LatLngLiteral) => void) {
  return new Promise<google.maps.LatLngLiteral | null>((resolve) => {
    // Permission prompts can stay open longer than the geolocation timeout.
    const locationTimeout = window.setTimeout(() => resolve(null), LOCATION_WAIT_MS);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        window.clearTimeout(locationTimeout);
        const center = { lat: coords.latitude, lng: coords.longitude };
        onLocation(center);
        resolve(center);
      },
      () => {
        window.clearTimeout(locationTimeout);
        resolve(null);
      },
      { maximumAge: 60_000, timeout: 3_000 },
    );
  });
}

export function usePlaceSearch(query: string, enabled: boolean) {
  const loadingStatus = useApiLoadingStatus();
  const unavailable = loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE;
  const keyword = query.trim();
  const [state, setState] = useState<SearchState>({ query: "", status: "idle", places: [] });
  const [retryCount, setRetryCount] = useState(0);
  const locationRequest = useRef<Promise<google.maps.LatLngLiteral | null> | null>(null);

  useEffect(() => {
    if (!enabled || !keyword || unavailable) return;

    if (!locationRequest.current && navigator.geolocation) {
      locationRequest.current = requestSearchLocation((center) => {
        locationRequest.current = Promise.resolve(center);
      });
    }

    let current = true;
    setState({ query: keyword, status: "loading", places: [] });

    const searchTimeout = window.setTimeout(() => {
      current = false;
      setState({ query: keyword, status: "error", places: [] });
    }, 15_000);

    const debounce = window.setTimeout(async () => {
      if (loadingStatus !== APILoadingStatus.LOADED) return;

      try {
        const { AutocompleteSuggestion } = await google.maps.importLibrary("places");
        const center = await locationRequest.current;
        if (!current) return;

        const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: keyword,
          ...(center && { locationBias: { center, radius: LOCATION_BIAS_RADIUS_METERS } }),
        });
        if (!current) return;

        const places = suggestions.flatMap(({ placePrediction }) => {
          if (!placePrediction) return [];

          return [{
            id: placePrediction.placeId,
            name: placePrediction.mainText?.toString() ?? placePrediction.text.toString(),
            description: placePrediction.secondaryText?.toString() ?? "",
          }];
        });
        setState({ query: keyword, status: "success", places });
      } catch {
        if (current) setState({ query: keyword, status: "error", places: [] });
      } finally {
        window.clearTimeout(searchTimeout);
      }
    }, 300);

    return () => {
      current = false;
      window.clearTimeout(debounce);
      window.clearTimeout(searchTimeout);
    };
  }, [keyword, enabled, retryCount, loadingStatus, unavailable]);

  const visible = enabled && keyword;
  const result = !visible
    ? { status: "idle" as const, places: [] }
    : unavailable
      ? { status: "unavailable" as const, places: [] }
      : state.query === keyword
        ? state
        : { status: "loading" as const, places: [] };

  return {
    ...result,
    retry: () => {
      setState({ query: keyword, status: "loading", places: [] });
      setRetryCount((count) => count + 1);
    },
  };
}
