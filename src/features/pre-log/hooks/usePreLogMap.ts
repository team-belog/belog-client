import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useGetMapPlans } from "@/features/pre-log/hooks/useGetMapPlans";
import type { MapPlan, PreLogPlan } from "@/features/pre-log/types";

const MARKER_ICON = "/icons/pre-log/pinMarker.svg";
const MARKER_SIZE = 36;
const FOCUSED_MARKER_SIZE = 48;

export function usePreLogMap(meetingId: number, sheetHeight: number) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<kakao.maps.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const hasCenteredRef = useRef(false);
  const selectedPlanIdRef = useRef<number | null>(null);
  const markersRef = useRef(new Map<number, kakao.maps.Marker>());
  const markerImagesRef = useRef<{
    normal: kakao.maps.MarkerImage;
    focused: kakao.maps.MarkerImage;
  } | null>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchNextPageError,
  } = useGetMapPlans(meetingId);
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
    hasCenteredRef.current = false;
    selectedPlanIdRef.current = null;
  }, [meetingId]);

  useEffect(() => {
    if (hasNextPage && !isFetching && !isFetchNextPageError) {
      void fetchNextPage({ cancelRefetch: false });
    }
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  const handleFocusPlan = (plan: PreLogPlan) => {
    const location = locationsById.get(plan.planId);
    const maps = window.kakao?.maps;
    const map = mapInstanceRef.current;
    if (!mapReady || !map || !maps || !location) return;
    const projection = map.getProjection();
    const target = projection.containerPointFromCoords(
      new maps.LatLng(location.latitude, location.longitude),
    );
    const coveredHeight = Math.min(
      sheetHeight,
      mapRef.current?.clientHeight ?? sheetHeight,
    );
    const center = projection.coordsFromContainerPoint(
      new maps.Point(target.x, target.y + coveredHeight / 2),
    );
    const images = markerImagesRef.current;
    if (images) {
      const previous = selectedPlanIdRef.current === null
        ? undefined
        : markersRef.current.get(selectedPlanIdRef.current);
      previous?.setImage(images.normal);
      previous?.setZIndex(0);
      const selected = markersRef.current.get(plan.planId);
      selected?.setImage(images.focused);
      selected?.setZIndex(1);
      selectedPlanIdRef.current = plan.planId;
    }
    map.panTo(center);
  };

  const initializeMap = useCallback(() => {
    const container = mapRef.current;
    if (!container || mapInstanceRef.current) return;
    const kakao = window.kakao;
    if (!kakao?.maps) return;
    kakao.maps.load(() => {
      if (mapRef.current !== container || mapInstanceRef.current) return;
      mapInstanceRef.current = new kakao.maps.Map(container, {
        center: new kakao.maps.LatLng(37.5665, 126.9780),
        level: 5,
      });
      setMapReady(true);
    });
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const kakao = window.kakao;
    if (!mapReady || !map || !kakao) return;
    const images = {
      normal: new kakao.maps.MarkerImage(
        MARKER_ICON,
        new kakao.maps.Size(MARKER_SIZE, MARKER_SIZE),
      ),
      focused: new kakao.maps.MarkerImage(
        MARKER_ICON,
        new kakao.maps.Size(FOCUSED_MARKER_SIZE, FOCUSED_MARKER_SIZE),
      ),
    };
    markerImagesRef.current = images;
    const markers = markersRef.current;

    locationsById.forEach((plan) => {
      const focused = plan.planId === selectedPlanIdRef.current;
      markers.set(plan.planId, new kakao.maps.Marker({
        map,
        position: new kakao.maps.LatLng(plan.latitude, plan.longitude),
        title: plan.title,
        image: focused ? images.focused : images.normal,
        zIndex: focused ? 1 : 0,
      }));
    });
    const first = locationsById.values().next().value;
    if (!hasCenteredRef.current && first) {
      map.setCenter(new kakao.maps.LatLng(first.latitude, first.longitude));
      hasCenteredRef.current = true;
    }
    return () => {
      markers.forEach((marker) => marker.setMap(null));
      markers.clear();
      markerImagesRef.current = null;
    };
  }, [mapReady, locationsById, meetingId]);

  const canFocusPlan = (plan: PreLogPlan) =>
    mapReady && plan.type === "LOCATION" && locationsById.has(plan.planId);

  return {
    mapRef,
    initializeMap,
    focusPlan: handleFocusPlan,
    canFocusPlan,
    isFetching,
    isFetchNextPageError,
    retryMapPlans: () => fetchNextPage({ cancelRefetch: false }),
  };
}
