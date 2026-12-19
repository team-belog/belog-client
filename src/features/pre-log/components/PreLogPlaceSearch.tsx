"use client";

import { useId, useState } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";

import type { PlaceSuggestion } from "@/features/pre-log/types";
import { usePlaceSearch } from "@/features/pre-log/hooks/usePlaceSearch";

interface PreLogPlaceSearchProps {
  value: PlaceSuggestion | null;
  onChange: (place: PlaceSuggestion | null) => void;
}

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export default function PreLogPlaceSearch(props: PreLogPlaceSearchProps) {
  if (!API_KEY) {
    return <p className="pretendard-m-12 px-4 text-red-500" role="alert">장소 검색을 사용할 수 없어요.</p>;
  }

  return (
    <APIProvider apiKey={API_KEY}>
      <PlaceSearchField {...props} />
    </APIProvider>
  );
}

function PlaceSearchField({ value, onChange }: PreLogPlaceSearchProps) {
  const inputId = useId();
  const [query, setQuery] = useState(value?.name ?? "");
  const { places, status, retry } = usePlaceSearch(query, !value);

  return (
    <div className="mx-4 flex flex-col gap-[10px]">
      <label htmlFor={inputId} className="pretendard-sb-16 text-main-black">장소 검색</label>
      <input
        id={inputId}
        type="search"
        value={query}
        autoComplete="off"
        placeholder="장소명이나 주소를 검색해 주세요"
        onChange={(event) => {
          setQuery(event.target.value);
          onChange(null);
        }}
        className="pretendard-m-15 h-[50px] w-full rounded-[12px] bg-[#F7F8F9] px-[15px] text-main-black placeholder:text-sub-gray-2 outline-none focus:ring-1 focus:ring-main-mint"
      />
      {value ? (
        <p className="pretendard-m-12 text-sub-gray-1" role="status">
          선택한 장소: {value.name}{value.description && ` · ${value.description}`}
          <span className="ml-2 font-medium text-main-black" translate="no">Google Maps</span>
        </p>
      ) : (
        status !== "idle" && <div className="max-h-[280px] overflow-y-auto overscroll-contain rounded-[12px] border border-sub-gray-3">
          {status === "loading" && <p className="pretendard-m-12 px-4 py-3 text-sub-gray-1" role="status">검색 중이에요.</p>}
          {status === "unavailable" && (
            <p className="pretendard-m-12 px-4 py-3 text-red-500" role="alert">
              장소 검색을 시작하지 못했어요. 페이지를 새로고침한 뒤 다시 시도해 주세요.
            </p>
          )}
          {status === "error" && (
            <div role="alert" className="flex items-center justify-between gap-2 px-4 py-3">
              <p className="pretendard-m-12 text-red-500">장소를 검색하지 못했어요.</p>
              <button type="button" onClick={retry} className="pretendard-m-12 shrink-0 text-main-black underline">다시 시도</button>
            </div>
          )}
          {status === "success" && places.length === 0 && (
            <p className="pretendard-m-12 px-4 py-3 text-sub-gray-1" role="status">검색 결과가 없어요.</p>
          )}
          {places.length > 0 && (
            <>
              <ul aria-label="장소 검색 결과">
                {places.map((place) => (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(place.name);
                        onChange(place);
                      }}
                      className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-[#F7F8F9] focus-visible:bg-[#F7F8F9]"
                    >
                      <span className="pretendard-m-15 text-main-black">{place.name}</span>
                      <span className="pretendard-m-12 text-sub-gray-1">{place.description}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="pretendard-m-12 px-4 pb-3 text-right text-main-black" translate="no">Google Maps</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
