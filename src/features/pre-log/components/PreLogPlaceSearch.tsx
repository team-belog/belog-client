"use client";

import { useId, useState } from "react";
import { usePlaceSearch } from "@/features/pre-log/hooks/usePlaceSearch";

interface PreLogPlaceSearchProps {
  value: kakao.maps.services.Place | null;
  onChange: (place: kakao.maps.services.Place | null) => void;
}

export default function PreLogPlaceSearch({ value, onChange }: PreLogPlaceSearchProps) {
  const inputId = useId();
  const [query, setQuery] = useState(value?.place_name ?? "");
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
          선택한 장소: {value.place_name} · {value.road_address_name || value.address_name}
        </p>
      ) : (
        status !== "idle" && <div className="max-h-[280px] overflow-y-auto overscroll-contain rounded-[12px] border border-sub-gray-3">
          {status === "loading" && <p className="pretendard-m-12 px-4 py-3 text-sub-gray-1" role="status">검색 중이에요.</p>}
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
            <ul aria-label="장소 검색 결과">
              {places.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(place.place_name);
                      onChange(place);
                    }}
                    className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-[#F7F8F9] focus-visible:bg-[#F7F8F9]"
                  >
                    <span className="pretendard-m-15 text-main-black">{place.place_name}</span>
                    <span className="pretendard-m-12 text-sub-gray-1">{place.road_address_name || place.address_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
