// 산 이름 → 사진 (디자인용 데이터, DB에는 저장하지 않음)
// 사진은 모두 Unsplash 라이선스(무료 사용, 출처 표기 의무 없음) 사진이고, 화면에는 사진가 이름을 함께 적는다.
// real: 그 산을 실제로 찍은 사진인지. false면 비슷한 한국 산 풍경이라 화면에 "자료 사진"으로 표시한다.
// 여기에 없는 산은 사진 대신 능선 그림(MountainThumb)을 보여 준다.

export type MountainPhoto = {
  photoId: string; // images.unsplash.com 주소의 사진 번호
  photographer: string;
  pageUrl: string; // Unsplash 사진 페이지(출처)
  real: boolean;
};

const PHOTOS: Record<string, MountainPhoto> = {
  지리산: {
    photoId: "photo-1690943045786-410ad4b46492",
    photographer: "Ian Jeon",
    pageUrl: "https://unsplash.com/photos/BGkuu1gmi3E",
    real: true, // 촬영지: Jiri-san, South Korea
  },
  설악산: {
    photoId: "photo-1700061291361-b8aa1f40abb8",
    photographer: "Austin Curtis",
    pageUrl: "https://unsplash.com/photos/oRVL-5_5swc",
    real: true, // 촬영지: 설악산국립공원
  },
  가지산: {
    photoId: "photo-1721999591032-a8b3845c9564",
    photographer: "Michael Ahn",
    pageUrl: "https://unsplash.com/photos/H6jpvgueJ_g",
    real: false, // 설악산 사진
  },
  덕유산: {
    photoId: "photo-1738675938782-fd5ecd5d4629",
    photographer: "Jinhan Moon",
    pageUrl: "https://unsplash.com/photos/5PlQeUXBMaE",
    real: false, // 눈 덮인 북한산 사진
  },
  속리산: {
    photoId: "photo-1700061291361-b8aa1f40abb8",
    photographer: "Austin Curtis",
    pageUrl: "https://unsplash.com/photos/oRVL-5_5swc",
    real: false, // 설악산 사진
  },
  신불산: {
    photoId: "photo-1699881827451-1200c726d380",
    photographer: "Hoang Trinh",
    pageUrl: "https://unsplash.com/photos/Qpv2Ba2Vksc",
    real: false, // 부산의 가을 산 사진
  },
};

export function getMountainPhoto(mountain: string): MountainPhoto | null {
  return PHOTOS[mountain.trim()] ?? null;
}

// Unsplash가 원하는 크기로 잘라서 보내 준다(서버에서 따로 줄일 필요 없음)
export function mountainPhotoUrl(photo: MountainPhoto, width: number, height?: number) {
  const size = height ? `&w=${width}&h=${height}` : `&w=${width}`;
  return `https://images.unsplash.com/${photo.photoId}?auto=format&fit=crop&q=70${size}`;
}
