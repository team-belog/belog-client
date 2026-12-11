// 카카오맵 JavaScript SDK 중 프로젝트에서 사용하는 부분만 선언
declare namespace kakao.maps {
  function load(callback: () => void): void;

  class LatLng {
    constructor(latitude: number, longitude: number);
  }

  class Size {
    constructor(width: number, height: number);
  }

  class Point {
    constructor(x: number, y: number);
    x: number;
    y: number;
  }

  class MapProjection {
    containerPointFromCoords(latlng: LatLng): Point;
    coordsFromContainerPoint(point: Point): LatLng;
  }

  class MarkerImage {
    constructor(src: string, size: Size);
  }

  class Map {
    constructor(container: HTMLElement, options: { center: LatLng; level: number });
    setCenter(latlng: LatLng): void;
    panTo(latlng: LatLng): void;
    getProjection(): MapProjection;
  }

  class Marker {
    constructor(options: { map?: Map; position: LatLng; title?: string; image?: MarkerImage; zIndex?: number });
    setMap(map: Map | null): void;
    setImage(image: MarkerImage): void;
    setZIndex(zIndex: number): void;
  }
}

interface Window {
  kakao?: typeof kakao;
}
