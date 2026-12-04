import { HOWTO_VIDEO_BASE } from "@/lib/constants/media";
import type { HowToVideoSlug } from "@/content/getStarted";

// The video file streams from the media CDN; poster and captions are small and
// served from this site, so <track> needs no cross-origin setup. Only the
// featured video preloads metadata; the rest load nothing until played.
export function HowToVideo({
  slug,
  locale,
  title,
  captionsLabel,
  featured = false,
}: {
  slug: HowToVideoSlug;
  locale: string;
  title: string;
  captionsLabel: { en: string; zh: string };
  featured?: boolean;
}) {
  const isZh = locale === "zh-HK";
  const file = `${slug}-${isZh ? "yue" : "en"}`;

  return (
    <figure className="howto-video">
      <video
        controls
        playsInline
        preload={featured ? "metadata" : "none"}
        poster={`/get-started/posters/${file}.jpg`}
        aria-label={title}
      >
        <source src={`${HOWTO_VIDEO_BASE}/${file}.mp4`} type="video/mp4" />
        <track
          kind="subtitles"
          src={`/get-started/captions/${file}.zh-Hant.vtt`}
          srcLang="zh-HK"
          label={captionsLabel.zh}
          default={isZh}
        />
        <track
          kind="subtitles"
          src={`/get-started/captions/${file}.en.vtt`}
          srcLang="en"
          label={captionsLabel.en}
          default={!isZh}
        />
      </video>
      <figcaption>{title}</figcaption>
    </figure>
  );
}
