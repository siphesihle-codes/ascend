import type { Video as VideoT } from "../types";

export function Video({ video }: { video: VideoT }) {
  return (
    <div className="video-wrap">
      <div className="vtitle">▶ {video.title}</div>
      <div className="video-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
          title={video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  );
}
