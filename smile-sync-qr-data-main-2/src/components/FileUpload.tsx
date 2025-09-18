
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { decodeQRData } from "@/utils/qrUtils";
import { PatientData } from "@/types/patient";
import jsQR from "jsqr";

interface FileUploadProps {
  onPatientDetected: (patient: PatientData) => void;
}

const FileUpload = ({ onPatientDetected }: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const enhancedQRDetection = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Strategy 1: Try different inversion settings
    const strategies = [
      { inversionAttempts: "attemptBoth" as const },
      { inversionAttempts: "onlyInvert" as const },
      { inversionAttempts: "dontInvert" as const }
    ];

    for (const strategy of strategies) {
      try {
        const code = jsQR(imageData.data, imageData.width, imageData.height, strategy);
        if (code && code.data) {
          console.log("✅ QR detected with strategy:", strategy.inversionAttempts);
          return code;
        }
      } catch (error) {
        console.log("QR detection strategy failed:", strategy.inversionAttempts, error);
      }
    }

    // Strategy 2: Try with different scaling if original failed
    const scales = [0.5, 0.75, 1.25, 1.5];
    
    for (const scale of scales) {
      try {
        const scaledWidth = Math.floor(canvas.width * scale);
        const scaledHeight = Math.floor(canvas.height * scale);
        
        const scaledCanvas = document.createElement('canvas');
        const scaledCtx = scaledCanvas.getContext('2d');
        
        if (scaledCtx) {
          scaledCanvas.width = scaledWidth;
          scaledCanvas.height = scaledHeight;
          
          // Use different smoothing settings
          scaledCtx.imageSmoothingEnabled = scale < 1;
          scaledCtx.imageSmoothingQuality = 'high';
          
          scaledCtx.drawImage(canvas, 0, 0, scaledWidth, scaledHeight);
          const scaledImageData = scaledCtx.getImageData(0, 0, scaledWidth, scaledHeight);
          
          const code = jsQR(scaledImageData.data, scaledImageData.width, scaledImageData.height, {
            inversionAttempts: "attemptBoth",
          });
          
          if (code && code.data) {
            console.log("✅ QR detected with scaling:", scale);
            return code;
          }
        }
      } catch (error) {
        console.log("Scaling strategy failed:", scale, error);
      }
    }

    // Strategy 3: Try with contrast/brightness adjustments
    try {
      const adjustedCanvas = document.createElement('canvas');
      const adjustedCtx = adjustedCanvas.getContext('2d');
      
      if (adjustedCtx) {
        adjustedCanvas.width = canvas.width;
        adjustedCanvas.height = canvas.height;
        
        // Apply contrast and brightness adjustments
        adjustedCtx.filter = 'contrast(150%) brightness(110%)';
        adjustedCtx.drawImage(canvas, 0, 0);
        
        const adjustedImageData = adjustedCtx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(adjustedImageData.data, adjustedImageData.width, adjustedImageData.height, {
          inversionAttempts: "attemptBoth",
        });
        
        if (code && code.data) {
          console.log("✅ QR detected with contrast/brightness adjustment");
          return code;
        }
      }
    } catch (error) {
      console.log("Contrast/brightness strategy failed:", error);
    }

    return null;
  };

  const processImage = async (file: File) => {
    setIsProcessing(true);
    console.log("📱 Processing phone-captured image:", file.name, "Size:", file.size, "Type:", file.type);
    
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = async () => {
        console.log("🖼️ Image loaded - Original dimensions:", img.width, "x", img.height);
        
        // Optimize canvas size for better QR detection
        const maxDimension = 1024;
        let { width, height } = img;
        
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
          console.log("📏 Resizing to:", width, "x", height);
        }
        
        canvas.width = width;
        canvas.height = height;
        
        if (ctx) {
          // Use high-quality scaling
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);
          
          console.log("🔍 Starting enhanced QR detection...");
          const code = enhancedQRDetection(canvas, ctx);
          
          if (code && code.data) {
            console.log("✅ QR Code found:", code.data);
            try {
              const patientData = await decodeQRData(code.data);
              onPatientDetected(patientData);
              
              toast({
                title: "✅ QR Code Detected!",
                description: `Patient: ${patientData.firstName} ${patientData.lastName}`,
              });
            } catch (error) {
              console.error("❌ Error decoding QR data:", error);
              toast({
                title: "❌ Invalid QR Code",
                description: "This QR code does not contain valid patient data",
                variant: "destructive"
              });
            }
          } else {
            console.log("❌ No QR code detected after all strategies");
            toast({
              title: "❌ No QR Code Found",
              description: "Could not detect a QR code. Try: 1) Better lighting 2) Hold phone steady 3) Ensure QR code fills most of the image",
              variant: "destructive"
            });
          }
        }
        setIsProcessing(false);
      };
      
      img.onerror = () => {
        console.error("❌ Failed to load image");
        toast({
          title: "❌ Error",
          description: "Failed to load the image. Please try a different image.",
          variant: "destructive"
        });
        setIsProcessing(false);
      };
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setUploadedImage(result);
        img.src = result;
      };
      reader.readAsDataURL(file);
      
    } catch (error) {
      console.error("❌ Error processing image:", error);
      toast({
        title: "❌ Error",
        description: "Failed to process the image. Please try again.",
        variant: "destructive"
      });
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      processImage(imageFile);
    } else {
      toast({
        title: "❌ Invalid File",
        description: "Please upload an image file (PNG, JPG, JPEG, WEBP)",
        variant: "destructive"
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImage(file);
    }
  };

  const clearUpload = () => {
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="space-y-4">
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              isDragging 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
          >
            {uploadedImage ? (
              <div className="space-y-4">
                <div className="relative inline-block">
                  <img 
                    src={uploadedImage} 
                    alt="Uploaded QR Code" 
                    className="max-w-xs max-h-64 rounded-lg border"
                  />
                  <Button
                    onClick={clearUpload}
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2 bg-white"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                {isProcessing && (
                  <div className="space-y-2">
                    <p className="text-sm text-blue-600 font-medium">🔍 Processing image with enhanced detection...</p>
                    <p className="text-xs text-gray-500">Trying multiple detection strategies for optimal results</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    Upload QR Code Image
                  </p>
                  <p className="text-sm text-gray-500 mb-2">
                    Drag and drop an image file or click to browse
                  </p>
                  <div className="text-xs text-gray-400 space-y-1">
                    <p>📱 <strong>Phone Tips:</strong></p>
                    <p>• Use good lighting when taking photo</p>
                    <p>• Hold phone steady and close to QR code</p>
                    <p>• Ensure QR code fills most of the frame</p>
                    <p>• Avoid shadows and reflections</p>
                  </div>
                </div>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Choose File"}
                </Button>
              </div>
            )}
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default FileUpload;
