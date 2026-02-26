import { useRef, useState, useCallback } from "react";
import { Camera, Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ImageCaptureProps {
  onImageCaptured: (base64: string) => void;
  isProcessing: boolean;
}

export function ImageCapture({ onImageCaptured, isProcessing }: ImageCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch {
      toast({ title: "Camera Error", description: "Could not access camera. Try uploading instead.", variant: "destructive" });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setCapturedImage(dataUrl);
    stopCamera();
  }, [stopCamera]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid File", description: "Please upload an image file.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCapturedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, [toast]);

  const processImage = () => {
    if (capturedImage) onImageCaptured(capturedImage);
  };

  const reset = () => {
    setCapturedImage(null);
    stopCamera();
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" />
      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileUpload} />

      {!isCameraActive && !capturedImage && (
        <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-border bg-muted/30 p-12">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <ImageIcon className="h-10 w-10 text-primary" />
          </div>
          <div className="text-center">
            <h3 className="font-display text-lg font-semibold text-foreground">Capture Classroom Board</h3>
            <p className="mt-1 text-sm text-muted-foreground">Take a photo or upload from your gallery</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={startCamera} className="gap-2">
              <Camera className="h-4 w-4" />
              Open Camera
            </Button>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
              <Upload className="h-4 w-4" />
              Upload Image
            </Button>
          </div>
        </div>
      )}

      {isCameraActive && (
        <div className="relative overflow-hidden rounded-xl border border-border">
          <video ref={videoRef} autoPlay playsInline className="w-full" />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
            <Button onClick={capturePhoto} size="lg" className="gap-2 shadow-lg">
              <Camera className="h-5 w-5" />
              Capture
            </Button>
            <Button variant="outline" onClick={stopCamera} size="lg" className="gap-2 bg-card/80 shadow-lg backdrop-blur-sm">
              <X className="h-5 w-5" />
              Cancel
            </Button>
          </div>
        </div>
      )}

      {capturedImage && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-border">
            <img src={capturedImage} alt="Captured" className="w-full" />
          </div>
          <div className="flex justify-center gap-3">
            <Button onClick={processImage} disabled={isProcessing} size="lg" className="gap-2">
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing with AI...
                </>
              ) : (
                "Extract & Structure Notes"
              )}
            </Button>
            <Button variant="outline" onClick={reset} disabled={isProcessing} size="lg">
              Retake
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
