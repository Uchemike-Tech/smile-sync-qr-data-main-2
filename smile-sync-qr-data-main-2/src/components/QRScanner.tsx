import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { PatientData } from "@/types/patient";
import { decodeQRData } from "@/utils/qrUtils";
import { getPatientById, savePatientData } from "@/utils/dataManager";
import { SwitchCamera, UserPlus, Camera, Upload, User, Phone, Mail, Calendar, MapPin } from "lucide-react";
import FileUpload from "@/components/FileUpload";
import Webcam from "react-webcam";
import jsQR from "jsqr";

interface QRScannerProps {
  codeType?: "qr" | "barcode" | "both";
}

const QRScanner = ({ codeType = "both" }: QRScannerProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedPatient, setScannedPatient] = useState<PatientData | null>(null);
  const [patientExists, setPatientExists] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [cameraReady, setCameraReady] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    };
  }, []);

  const checkPatientExists = async (patient: PatientData): Promise<boolean> => {
    try {
      const existingPatient = await getPatientById(patient.id);
      return existingPatient !== null;
    } catch (error) {
      console.error("Error checking if patient exists:", error);
      return false;
    }
  };

  const handleSavePatient = async () => {
    if (!scannedPatient) return;

    setIsSaving(true);
    try {
      await savePatientData(scannedPatient);
      setPatientExists(true);
      toast({
        title: "✅ Patient Saved Successfully!",
        description: `${scannedPatient.firstName} ${scannedPatient.lastName} has been added to the database.`,
      });
    } catch (error) {
      console.error("Error saving patient:", error);
      toast({
        title: "❌ Error Saving Patient",
        description: "Failed to save patient to database. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const switchCamera = () => {
    setCameraReady(false);
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  };

  const handlePatientDetected = async (patientData: PatientData) => {
    const exists = await checkPatientExists(patientData);
    
    setScannedPatient(patientData);
    setPatientExists(exists);
    setIsScanning(false);
    
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }

    // Add haptic feedback for mobile devices
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    // Play success sound
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.log("Audio feedback not available");
    }

    // Show success message with patient name
    toast({
      title: "🎉 Code Successfully Scanned!",
      description: `${patientData.firstName} ${patientData.lastName} - Patient data loaded and ready`,
      duration: 4000,
    });

    console.log("✅ Scan completed successfully for patient:", patientData.firstName, patientData.lastName);
  };

  const handleQRDetected = async (data: string) => {
    try {
      console.log("🔍 Processing QR data:", data);
      const patientData = await decodeQRData(data);
      console.log("✅ Successfully decoded patient data:", patientData);
      await handlePatientDetected(patientData);
    } catch (error) {
      console.error("❌ Error decoding QR data:", error);
      toast({
        title: "❌ Invalid QR Code",
        description: "This QR code does not contain valid patient data",
        variant: "destructive"
      });
    }
  };

  const enhancedQRDetection = (imageData: ImageData) => {
    const strategies = [
      () => jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth",
      }),
      () => jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "onlyInvert",
      }),
      () => jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      }),
    ];

    for (const strategy of strategies) {
      try {
        const result = strategy();
        if (result && result.data) {
          return result;
        }
      } catch (error) {
        console.log("QR detection strategy failed:", error);
      }
    }
    return null;
  };

  const scanBarcode = (canvas: HTMLCanvasElement) => {
    import('quagga').then((Quagga) => {
      try {
        Quagga.default.decodeSingle({
          src: canvas.toDataURL(),
          numOfWorkers: 0,
          inputStream: {
            size: 640
          },
          locator: {
            patchSize: "medium",
            halfSample: false
          },
          decoder: {
            readers: ["code_128_reader", "ean_reader", "ean_8_reader", "code_39_reader"]
          }
        }, (result: any) => {
          if (result && result.codeResult) {
            console.log("✅ Barcode detected:", result.codeResult.code);
            handleBarcodeDetected(result.codeResult.code);
          }
        });
      } catch (error) {
        console.log("Barcode detection failed:", error);
      }
    }).catch(() => {
      console.log("Quagga library not available");
    });
  };

  const handleBarcodeDetected = async (data: string) => {
    try {
      console.log("Processing barcode data:", data);
      const patientData = await decodeQRData(data);
      handlePatientDetected(patientData);
    } catch (error) {
      console.error("Failed to decode barcode:", error);
      toast({
        title: "❌ Invalid Barcode",
        description: "This barcode doesn't contain valid patient data",
        variant: "destructive",
      });
    }
  };

  const captureAndScan = () => {
    if (!webcamRef.current || !isScanning || !cameraReady) return;

    try {
      // Use optimized image size for faster processing
      const imageSrc = webcamRef.current.getScreenshot({
        width: 480,
        height: 360,
        imageSmoothing: false
      });
      
      if (!imageSrc) return;

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      const img = new Image();

      img.onload = () => {
        try {
          // Optimize canvas size for faster processing
          canvas.width = 320;
          canvas.height = 240;
          
          if (ctx) {
            // Use faster image rendering
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            
            // Try QR code detection first (if enabled) with optimized settings
            if (codeType === "qr" || codeType === "both") {
              const qrCode = enhancedQRDetection(imageData);
              if (qrCode && qrCode.data) {
                console.log("✅ QR Code detected:", qrCode.data);
                handleQRDetected(qrCode.data);
                return;
              }
            }

            // Try barcode detection if QR fails or barcode is specifically requested
            if (codeType === "barcode" || codeType === "both") {
              scanBarcode(canvas);
            }
          }
        } catch (error) {
          console.error("Error processing camera image:", error);
        }
      };
      
      img.src = imageSrc;
    } catch (error) {
      console.error("Error capturing camera screenshot:", error);
    }
  };

  const startScanning = () => {
    if (!webcamRef.current || !cameraReady) return;
    
    setIsScanning(true);
    console.log("🔍 Starting QR/Barcode scanning...");
    setScannedPatient(null);
    setPatientExists(false);
    
    // Optimized scanning interval for better responsiveness
    scanIntervalRef.current = setInterval(captureAndScan, 300);
  };

  const stopScanning = () => {
    console.log("⏹️ Stopping scan...");
    setIsScanning(false);
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
  };

  const handleCameraReady = () => {
    console.log("📷 Camera is ready!");
    setCameraReady(true);
  };

  const handleCameraError = (error: string | DOMException) => {
    console.error("📷 Camera error:", error);
    setCameraReady(false);
    toast({
      title: "Camera Error",
      description: "Unable to access camera. Please check permissions and try again.",
      variant: "destructive"
    });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="camera" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="camera">📷 Camera Scan (QR & Barcode)</TabsTrigger>
          <TabsTrigger value="upload">📁 Upload Image</TabsTrigger>
        </TabsList>

        <TabsContent value="camera" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">
                    {codeType === "qr" ? "QR Code Scanner" : 
                     codeType === "barcode" ? "Barcode Scanner" : 
                     "QR Code & Barcode Scanner"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {codeType === "qr" ? "Scan QR codes to quickly load patient information" :
                     codeType === "barcode" ? "Scan barcodes to quickly load patient information" :
                     "Scan QR codes or barcodes to quickly load patient information"}
                  </p>
                </div>

                <div className="flex justify-center">
                  {!isScanning ? (
                    <Button 
                      onClick={startScanning} 
                      disabled={!cameraReady}
                      className="w-full max-w-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg h-12 md:h-11 text-sm md:text-base font-semibold"
                    >
                      🔍 Start {codeType === "qr" ? "QR" : codeType === "barcode" ? "Barcode" : "QR/Barcode"} Scan
                    </Button>
                  ) : (
                    <Button 
                      onClick={stopScanning} 
                      className="w-full max-w-md bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg h-12 md:h-11 text-sm md:text-base font-semibold"
                    >
                      ⏹️ Stop Scanning
                    </Button>
                  )}
                </div>

                {isScanning && (
                  <div className="flex flex-col items-center space-y-4">
                    <div className="relative">
                      <Webcam
                        ref={webcamRef}
                        videoConstraints={{
                          facingMode: facingMode,
                          width: { ideal: 640, max: 1024 },
                          height: { ideal: 480, max: 768 }
                        }}
                        className="rounded-lg max-w-full h-48 md:h-64 object-cover"
                        onUserMedia={handleCameraReady}
                        onUserMediaError={handleCameraError}
                      />
                      
                      {/* Scanning overlay */}
                      <div className="absolute inset-0 border-2 border-emerald-500 rounded-lg pointer-events-none">
                        <div className="absolute top-2 left-2 w-6 h-6 border-t-4 border-l-4 border-emerald-500"></div>
                        <div className="absolute top-2 right-2 w-6 h-6 border-t-4 border-r-4 border-emerald-500"></div>
                        <div className="absolute bottom-2 left-2 w-6 h-6 border-b-4 border-l-4 border-emerald-500"></div>
                        <div className="absolute bottom-2 right-2 w-6 h-6 border-b-4 border-r-4 border-emerald-500"></div>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 animate-pulse"></div>
                      </div>
                      
                      <div className="absolute top-2 left-1/2 transform -translate-x-1/2 flex items-center gap-2">
                        <Button
                          onClick={switchCamera}
                          variant="outline"
                          size="sm"
                          className="bg-white/90 hover:bg-white border-emerald-200 text-emerald-700"
                        >
                          <SwitchCamera className="h-4 w-4 mr-1" />
                          {facingMode === "environment" ? "Back" : "Front"}
                        </Button>
                        
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cameraReady ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                        }`}>
                          {cameraReady ? '📷 Ready' : '📷 Loading...'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <p className="text-sm text-emerald-700 font-medium">
                        {cameraReady 
                          ? "📱 Hold steady and center the QR code or barcode in the frame" 
                          : "⏳ Waiting for camera to load..."
                        }
                      </p>
                      <p className="text-xs text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full inline-block">
                        Supports QR codes and barcodes (CODE128, EAN, CODE39)
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold mb-2">Upload Image</h3>
                <p className="text-sm text-muted-foreground">
                  Upload an image containing a QR code or barcode to extract patient information
                </p>
              </div>
              <FileUpload onPatientDetected={handlePatientDetected} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {scannedPatient && (
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 shadow-xl">
          <CardContent className="pt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-emerald-800 flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Patient Details
                </h3>
                <div className="flex items-center gap-2">
                  <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white animate-pulse shadow-lg">
                    🎉 Successfully Scanned
                  </Badge>
                  <Badge className={patientExists ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white" : "bg-gradient-to-r from-amber-500 to-orange-500 text-white"}>
                    {patientExists ? "📁 In Database" : "📋 New Patient"}
                  </Badge>
                </div>
              </div>

              {!patientExists && (
                <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-amber-800 mb-1">📋 New Patient Record</p>
                      <p className="text-sm text-amber-700">This patient is not in your database. Save to add them.</p>
                    </div>
                    <Button
                      onClick={handleSavePatient}
                      disabled={isSaving}
                      size="sm"
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white ml-4 shadow-lg"
                    >
                      <UserPlus className="h-4 w-4 mr-1" />
                      {isSaving ? "Saving..." : "Save Patient"}
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-emerald-200 shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Full Name</p>
                        <p className="font-medium">{scannedPatient.firstName} {scannedPatient.lastName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">{scannedPatient.phone || "Not provided"}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{scannedPatient.email || "Not provided"}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Date of Birth</p>
                        <p className="font-medium">{scannedPatient.dateOfBirth || "Not provided"}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Gender</p>
                        <p className="font-medium">{scannedPatient.gender || "Not provided"}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {scannedPatient.medicalInformation && (
                  <div className="mt-4 pt-4 border-t border-green-200">
                    <p className="text-sm text-gray-500 mb-1">Medical Information</p>
                    <p className="text-sm text-gray-700">{scannedPatient.medicalInformation}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QRScanner;