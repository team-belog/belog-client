import { useEffect, useMemo, useRef, useState } from "react";
import { useMap } from "@vis.gl/react-google-maps";

import { useGetMapPlans } from "@/features/pre-log/hooks/useGetMapPlans";
import type { MapPlan, PreLogPlan } from "@/features/pre-log/types";

export function usePreLogMap(meetingId: number, sheetHeight: number) {
  const map = useMap();
  const centeredMapRef = useRef<google.maps.Map | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const { data, fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } =
    useGetMapPlans(meetingId);
  const locationsById = useMemo(() => {
    const locations = new Map<number, MapPlan>();
    data?.pages.forEach((page) => {
      page.items.forEach((plan) => {
        if (
          Number.isFinite(plan.latitude) &&
          Number.isFinite(plan.longitude) &&
          Math.abs(plan.latitude) <= 90 &&
          Math.abs(plan.longitude) <= 180
        ) {
          locations.set(plan.planId, plan);
        }
      });
    });
    return locations;
  }, [data]);

  useEffect(() => {
    if (hasNextPage && !isFetching && !isFetchNextPageError) {
      void fetchNextPage({ cancelRefetch: false });
    }
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  useEffect(() => {
    const first = locationsById.values().next().value;
    if (!map || centeredMapRef.current === map || !first) return;

    map.panTo({ lat: first.latitude, lng: first.longitude });
    centeredMapRef.current = map;
  }, [map, locationsById]);

  const panToPlan = (plan: MapPlan) => {
    if (!map) return;

    const coveredHeight = Math.min(sheetHeight, map.getDiv().clientHeight);
    map.panTo({ lat: plan.latitude, lng: plan.longitude });
    map.panBy(0, coveredHeight / 2);
  };

  const selectMarker = (plan: MapPlan) => {
    if (!map) return;

    map.setZoom(17);
    panToPlan(plan);
    setSelectedPlanId((previous) =>
      previous === plan.planId ? null : plan.planId,
    );
  };

  const focusPlan = (plan: PreLogPlan) => {
    const location = locationsById.get(plan.planId);
    if (!map || plan.type !== "LOCATION" || !location) return;

    panToPlan(location);
    setSelectedPlanId(plan.planId);
  };

  const canFocusPlan = (plan: PreLogPlan) =>
    !!map && plan.type === "LOCATION" && locationsById.has(plan.planId);

  return {
    locations: Array.from(locationsById.values()),
    selectedPlanId,
    selectMarker,
    focusPlan,
    canFocusPlan,
    isFetching,
    isFetchNextPageError,
    retryMapPlans: () => fetchNextPage({ cancelRefetch: false }),
  };
}
