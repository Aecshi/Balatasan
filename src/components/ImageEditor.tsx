import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { Button } from "./ui/button";
import { X, ZoomIn, ZoomOut } from "lucide-react";

interface ImageEditorProps {
  imageSrc: string;
  onSave: (croppedImage: Blob) => void;
  onCancel: () => void;
}

const ImageEditor = ({ imageSrc, onSave, onCancel }: ImageEditorProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropComplete = useCallback(
    (croppedArea: any, croppedAreaPixels: any) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleSave = async () => {
    setIsProcessing(true);
    try {
      const image = new Image();
      image.src = imageSrc;

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;

        canvas.width = croppedAreaPixels.width;
        canvas.height = croppedAreaPixels.height;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(
            image,
            croppedAreaPixels.x * scaleX,
            croppedAreaPixels.y * scaleY,
            croppedAreaPixels.width * scaleX,
            croppedAreaPixels.height * scaleY,
            0,
            0,
            croppedAreaPixels.width,
            croppedAreaPixels.height
          );

          canvas.toBlob(
            (blob) => {
              if (blob) {
                onSave(blob);
              }
              setIsProcessing(false);
            },
            "image/jpeg",
            0.9
          );
        }
      };
    } catch (error) {
      console.error("Error processing image:", error);
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Edit Profile Picture</h2>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-muted rounded-md transition-colors"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Cropper */}
        <div className="relative w-full h-80 bg-muted">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center justify-center gap-4 p-4 border-t border-border">
          <button
            onClick={() => setZoom(Math.max(1, zoom - 0.1))}
            className="p-2 bg-muted hover:bg-muted/80 rounded-md transition-colors"
          >
            <ZoomOut className="h-5 w-5 text-foreground" />
          </button>

          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-32 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-accent"
          />

          <button
            onClick={() => setZoom(Math.min(3, zoom + 0.1))}
            className="p-2 bg-muted hover:bg-muted/80 rounded-md transition-colors"
          >
            <ZoomIn className="h-5 w-5 text-foreground" />
          </button>

          <span className="text-sm text-muted-foreground ml-2">{(zoom * 100).toFixed(0)}%</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 p-4 border-t border-border bg-muted/30">
          <Button
            onClick={onCancel}
            variant="outline"
            className="flex-1"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1"
            disabled={isProcessing || !croppedAreaPixels}
          >
            {isProcessing ? "Processing..." : "Save & Upload"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
