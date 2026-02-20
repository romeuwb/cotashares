import { useEffect, useRef } from "react";
import "@photo-sphere-viewer/core/index.css";

interface PhotoSphere360Props {
  imageUrl: string;
  className?: string;
}

const PhotoSphere360 = ({ imageUrl, className = "" }: PhotoSphere360Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let viewer: any;

    const init = async () => {
      const { Viewer } = await import("@photo-sphere-viewer/core");

      viewer = new Viewer({
        container: containerRef.current!,
        panorama: imageUrl,
        defaultYaw: 0,
        defaultPitch: 0,
        touchmoveTwoFingers: false,
        mousewheelCtrlKey: true,
        navbar: ["zoom", "fullscreen"],
      });

      viewerRef.current = viewer;
    };

    init().catch(console.error);

    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, [imageUrl]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height: "100%" }}
    />
  );
};

export default PhotoSphere360;
