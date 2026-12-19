"use client";

import { useRef, useState, useEffect } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AdvancedMarker, APILoadingStatus, APIProvider, Map, useApiLoadingStatus, useMap } from "@vis.gl/react-google-maps";

import PreLogPlanList from "@/features/pre-log/components/PreLogPlanList";
import { useGetMapPlans } from "@/features/pre-log/hooks/useGetMapPlans";
import type { MapPlanCategory, PreLogPlan } from "@/features/pre-log/types";

const PIN_ICONS: Record<MapPlanCategory, { dark: string; active: string }> = {
  RESTAURANT: {
    dark: "/icons/pre-log/pins/pin-restaurant-dark.svg",
    active: "/icons/pre-log/pins/pin-restaurant-active.svg",
  },
  CAFE: {
    dark: "/icons/pre-log/pins/pin-cafe-dark.svg",
    active: "/icons/pre-log/pins/pin-cafe-active.svg",
  },
  STAY: {
    dark: "/icons/pre-log/pins/pin-stay-dark.svg",
    active: "/icons/pre-log/pins/pin-stay-active.svg",
  },
  ETC: {
    dark: "/icons/pre-log/pins/pin-etc-dark.svg",
    active: "/icons/pre-log/pins/pin-etc-active.svg",
  },
};

interface PreLogMapViewProps {
  meetingId: number;
  onSelectPlan?: (plan: PreLogPlan) => void;
  onDeletePlan?: (plan: PreLogPlan) => void;
  onTogglePlanPin?: (plan: PreLogPlan) => void;
  onLikePlan?: (plan: PreLogPlan) => void;
}

const SHEET_MIN_HEIGHT = 120;
const SHEET_DEFAULT_HEIGHT = 320;
const SHEET_TOP_INSET = 80;

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID ?? "";

function MapLoadError() {
  const status = useApiLoadingStatus();
  if (status !== APILoadingStatus.FAILED && status !== APILoadingStatus.AUTH_FAILURE) return null;

  const retry = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") === "map") {
      window.location.reload();
      return;
    }

    url.searchParams.set("tab", "map");
    window.location.replace(url.toString());
  };

  return (
    <div role="alert" className="absolute inset-x-4 top-4 z-20 rounded-[12px] bg-white p-4">
      <p className="pretendard-m-15">지도를 불러오지 못했어요.</p>
      <button type="button" className="mt-2 underline" onClick={retry}>
        다시 시도
      </button>
    </div>
  );
}

function MapMarkers({ meetingId, sheetHeight }: { meetingId: number, sheetHeight: number }) {
  const map = useMap();
  const { data } = useGetMapPlans(meetingId);
  const mapPlans = data?.pages.flatMap((page) => page.items) ?? [];
  const centeredRef = useRef(false);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);

  useEffect(() => {
    if (!map || centeredRef.current || mapPlans.length === 0) return;
    const first = mapPlans[0];
    map.panTo({ lat: first.latitude, lng: first.longitude });
    centeredRef.current = true;
  }, [map, mapPlans]);

  const handleMarkerClick = (planId: number, lat: number, lng: number) => {
    if (!map) return;
    map.setZoom(17);
    map.panTo({ lat, lng });
    map.panBy(0, sheetHeight / 2);
    setSelectedPlanId((prev) => (prev === planId ? null : planId));
  };

  return (
    <>
      {mapPlans.map((plan) => {
        const isSelected = selectedPlanId === plan.planId;
        const pinSrc = isSelected
          ? PIN_ICONS[plan.category].active
          : PIN_ICONS[plan.category].dark;
        return (
          <AdvancedMarker
            key={plan.planId}
            position={{ lat: plan.latitude, lng: plan.longitude }}
            title={plan.title}
            onClick={() => handleMarkerClick(plan.planId, plan.latitude, plan.longitude)}
          >
            <div className="flex flex-col items-center">
              {isSelected && (
                <div className="mb-[6px] rounded-[100px] bg-main-mint px-[8px] py-[4px]">
                  <span className="pretendard-sb-10 whitespace-nowrap text-black">{plan.title}</span>
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pinSrc} alt="" width={36} height={48} />
            </div>
          </AdvancedMarker>
        );
      })}
    </>
  );
}

export default function PreLogMapView({
  meetingId,
  onSelectPlan,
  onDeletePlan,
  onTogglePlanPin,
  onLikePlan,
}: PreLogMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);
  const [sheetHeight, setSheetHeight] = useState(SHEET_DEFAULT_HEIGHT);

  const { data } = useGetMapPlans(meetingId);
  const firstPlan = data?.pages[0]?.items[0];
  const defaultCenter = firstPlan
    ? { lat: firstPlan.latitude, lng: firstPlan.longitude }
    : { lat: 37.5665, lng: 126.978 };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startY: event.clientY, startHeight: sheetHeight };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !containerRef.current) return;
    const maxHeight = containerRef.current.clientHeight - SHEET_TOP_INSET;
    const delta = dragRef.current.startY - event.clientY;
    const nextHeight = dragRef.current.startHeight + delta;
    setSheetHeight(Math.min(Math.max(nextHeight, SHEET_MIN_HEIGHT), maxHeight));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
  };

  return (
    <div ref={containerRef} className="relative min-h-0 w-full flex-1 overflow-hidden">
      <APIProvider apiKey={API_KEY}>
        <Map
          mapId={MAP_ID}
          defaultCenter={defaultCenter}
          defaultZoom={14}
          disableDefaultUI
          className="absolute inset-0"
        >
          <MapMarkers meetingId={meetingId} sheetHeight={sheetHeight} />
        </Map>
        <MapLoadError />
      </APIProvider>

      <div
        className="absolute inset-x-0 bottom-0 z-10 flex flex-col overflow-hidden rounded-t-[38px] bg-main-white shadow-[0_-4px_20px_0_rgba(0,0,0,0.05)]"
        style={{ height: sheetHeight }}
      >
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="목록 크기 조절"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="flex shrink-0 cursor-grab touch-none items-center justify-center py-[10px] active:cursor-grabbing"
        >
          <div className="h-[5px] w-[70px] rounded-[8px] bg-sub-gray-3" />
        </div>

        <PreLogPlanList
          meetingId={meetingId}
          filter="all"
          onSelectPlan={onSelectPlan}
          onDeletePlan={onDeletePlan}
          onTogglePlanPin={onTogglePlanPin}
          onLikePlan={onLikePlan}
          emptyMessage="아직 등록된 목록이 없어요"
          emptyClassName="py-[40px]"
          className="scrollbar-none flex flex-1 flex-col gap-[30px] overflow-y-auto overscroll-contain"
        />
      </div>
    </div>
  );
}
