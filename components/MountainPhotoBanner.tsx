// 일정 상세 화면 위쪽의 산 사진 (디자인 개편). 사진이 없는 산이면 아무것도 보여 주지 않는다.
// 사진 아래쪽에 사진가 이름(Unsplash)과, 그 산이 아닌 비슷한 풍경이면 "자료 사진"을 적는다.
import { getMountainPhoto, mountainPhotoUrl } from "@/lib/mountain-photos";

export default function MountainPhotoBanner({ mountain }: { mountain: string }) {
  const photo = getMountainPhoto(mountain);
  if (!photo) return null;

  return (
    <figure className="relative mb-8 h-56 overflow-hidden rounded-[20px] bg-primary-dark md:h-80">
      {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash가 크기를 맞춰 보내 주므로 next/image 변환이 필요 없음 */}
      <img
        src={mountainPhotoUrl(photo, 1200, 640)}
        alt={photo.real ? `${mountain} 풍경 사진` : ""}
        className="size-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent"
      />
      <figcaption className="absolute bottom-3 right-4 text-[14px] text-white/90 [text-shadow:0_1px_4px_rgba(0,0,0,0.5)]">
        {photo.real ? "" : "자료 사진 · "}사진: {photo.photographer} / Unsplash
      </figcaption>
    </figure>
  );
}
