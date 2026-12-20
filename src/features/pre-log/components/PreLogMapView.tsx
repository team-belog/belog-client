"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AdvancedMarker, APILoadingStatus, APIProvider, Map, useApiLoadingStatus } from "@vis.gl/react-google-maps";

import PreLogPlanList from "@/features/pre-log/components/PreLogPlanList";
import { usePreLogMap } from "@/features/pre-log/hooks/usePreLogMap";
import type { MapPlan, MapPlanCategory, PreLogPlan } from "@/features/pre-log/types";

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
  onEditPlan?: (plan: PreLogPlan) => void;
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

function MapMarkers({
  locations,
  selectedPlanId,
  onSelect,
}: {
  locations: MapPlan[];
  selectedPlanId: number | null;
  onSelect: (plan: MapPlan) => void;
}) {
  return (
    <>
      {locations.map((plan) => {
        const isSelected = selectedPlanId === plan.planId;
        const pinSrc = isSelected
          ? PIN_ICONS[plan.category].active
          : PIN_ICONS[plan.category].dark;
        return (
          <AdvancedMarker
            key={plan.planId}
            position={{ lat: plan.latitude, lng: plan.longitude }}
            title={plan.title}
            zIndex={isSelected ? 1 : 0}
            onClick={() => onSelect(plan)}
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

export default function PreLogMapView(props: PreLogMapViewProps) {
  return (
    <APIProvider apiKey={API_KEY}>
      <PreLogMapContent key={props.meetingId} {...props} />
    </APIProvider>
  );
}

function PreLogMapContent({
  meetingId,
  onSelectPlan,
  onDeletePlan,
  onEditPlan,
  onTogglePlanPin,
  onLikePlan,
}: PreLogMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);
  const [sheetHeight, setSheetHeight] = useState(SHEET_DEFAULT_HEIGHT);

  const {
    locations,
    selectedPlanId,
    selectMarker,
    focusPlan,
    canFocusPlan,
    isFetching,
    isFetchNextPageError,
    retryMapPlans,
  } = usePreLogMap(meetingId, sheetHeight);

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
      <Map
        mapId={MAP_ID}
        defaultCenter={{ lat: 37.5665, lng: 126.978 }}
        defaultZoom={14}
        disableDefaultUI
        className="absolute inset-0"
      >
        <MapMarkers locations={locations} selectedPlanId={selectedPlanId} onSelect={selectMarker} />
      </Map>
      <MapLoadError />
      {isFetchNextPageError && (
        <div className="absolute inset-x-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-white p-3 text-sm">
          <p role="status">일부 장소를 불러오지 못했어요</p>
          <button
            type="button"
            onClick={() => void retryMapPlans()}
            disabled={isFetching}
            className="shrink-0 px-2 py-1 font-medium underline underline-offset-4 disabled:opacity-50"
          >
            다시 시도
          </button>
        </div>
      )}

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
          onFocusPlan={focusPlan}
          canFocusPlan={canFocusPlan}
          onDeletePlan={onDeletePlan}
          onEditPlan={onEditPlan}
          onTogglePlanPin={onTogglePlanPin}
          onLikePlan={onLikePlan}
          emptyMessage="아직 등록된 목록이 없어요"
          emptyClassName="py-[40px]"
          className="scrollbar-none flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain"
        />
      </div>
    </div>
  );
}
