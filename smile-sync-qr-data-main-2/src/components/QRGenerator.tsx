import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PatientData } from "@/types/patient";
import { getAllPatients } from "@/utils/dataManager";
import { encodeQRData } from "@/utils/qrUtils";
import { QrCodeIcon } from "lucide-react";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";

interface QRGeneratorProps {
  codeType?: "qr" | "barcode";
}

const QRGenerator = ({ codeType: propCodeType }: QRGeneratorProps) => {
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>("");
  const [barcodeDataURL, setBarcodeDataURL] = useState<string>("");
  const [codeType, setCodeType] = useState<"qr" | "barcode">(propCodeType || "qr");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const patientsData = await getAllPatients();
      setPatients(patientsData);
    } catch (error) {
      console.error("Error loading patients:", error);
      toast({
        title: "❌ Error Loading Patients",
        description: "Failed to load patient list. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    setSelectedPatient(patient || null);
    // Clear any existing codes when patient changes
    setQrCodeDataURL("");
    setBarcodeDataURL("");
  };

  const generateSimpleQRCode = async (patient: PatientData): Promise<string> => {
    // Create compact patient data for QR code
    const minimalData = {
      id: patient.id,
      fn: patient.firstName,
      ln: patient.lastName,
      ph: patient.phone,
      em: patient.email || '',
      dob: patient.dateOfBirth || '',
      gen: patient.gender || '',
      med: patient.medicalInformation || '',
      all: patient.allergies || '',
      emer: patient.emergencyContactName || '',
      emerPh: patient.emergencyPhone || ''
    };
    
    const qrString = JSON.stringify({
      type: 'patient',
      data: minimalData
    });
    
    // Generate QR code optimized for easy scanning across all devices
    const qrCodeDataURL = await QRCode.toDataURL(qrString, {
      errorCorrectionLevel: 'M', // Medium error correction for optimal balance
      type: 'image/png',
      quality: 0.92,
      margin: 4, // Good margin for reliable detection
      color: {
        dark: '#000000', // Pure black for maximum contrast
        light: '#FFFFFF' // Pure white background
      },
      width: 512, // Larger size for better scanning
      rendererOpts: {
        quality: 0.92
      }
    });

    return qrCodeDataURL;
  };

  const generateBarcode = async (patient: PatientData): Promise<string> => {
    const canvas = document.createElement('canvas');
    
    // Use only patient ID for ultra-short barcode
    const barcodeString = patient.id;
    
    JsBarcode(canvas, barcodeString, {
      format: "CODE128",
      width: 1, // Even thinner lines for maximum compactness
      height: 60, // Even shorter height
      displayValue: false,
      background: "#ffffff",
      lineColor: "#000000",
      margin: 3, // Minimal margin
      fontSize: 0 // No text display
    });
    
    return canvas.toDataURL();
  };

  const handleGenerateCode = async () => {
    if (!selectedPatient) return;

    try {
      setLoading(true);
      console.log(`Generating ${codeType === 'qr' ? 'QR code' : 'barcode'} for patient:`, selectedPatient.id);
      
      if (codeType === 'qr') {
        const qrDataURL = await generateSimpleQRCode(selectedPatient);
        setQrCodeDataURL(qrDataURL);
        setBarcodeDataURL("");
      } else {
        const barcodeDataURL = await generateBarcode(selectedPatient);
        setBarcodeDataURL(barcodeDataURL);
        setQrCodeDataURL("");
      }
      
      toast({
        title: `✅ ${codeType === 'qr' ? 'QR Code' : 'Barcode'} Generated!`,
        description: `${codeType === 'qr' ? 'QR code' : 'Barcode'} created for ${selectedPatient.firstName} ${selectedPatient.lastName}`,
      });
    } catch (error) {
      console.error(`Error generating ${codeType}:`, error);
      toast({
        title: "❌ Generation Failed",
        description: `Failed to generate ${codeType === 'qr' ? 'QR code' : 'barcode'}. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCode = () => {
    const dataURL = qrCodeDataURL || barcodeDataURL;
    if (!dataURL || !selectedPatient) return;

    const link = document.createElement('a');
    link.download = `patient-${codeType}-${selectedPatient.firstName}-${selectedPatient.lastName}.png`;
    link.href = dataURL;
    link.click();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCodeIcon className="h-5 w-5" />
            QR Code & Barcode Generator
          </CardTitle>
          <CardDescription>
            Generate QR codes or barcodes for patient information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Select Patient</label>
            <Select value={selectedPatient?.id || ""} onValueChange={handlePatientSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a patient..." />
              </SelectTrigger>
              <SelectContent>
                {patients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName} - {patient.phone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!propCodeType && (
            <div>
              <label className="text-sm font-medium">Code Type</label>
              <Select value={codeType} onValueChange={(value: "qr" | "barcode") => setCodeType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="qr">📱 QR Code</SelectItem>
                  <SelectItem value="barcode">📊 Barcode</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {selectedPatient && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-blue-800">Selected Patient</h4>
                  <div className="text-sm text-blue-700">
                    <p><strong>Name:</strong> {selectedPatient.firstName} {selectedPatient.lastName}</p>
                    <p><strong>Phone:</strong> {selectedPatient.phone}</p>
                    <p><strong>Email:</strong> {selectedPatient.email || "Not provided"}</p>
                  </div>
                </div>
                <Button 
                  onClick={handleGenerateCode} 
                  disabled={loading}
                  className="w-full mt-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg font-semibold"
                >
                  {loading ? "⏳ Generating..." : `🎯 Generate ${codeType === 'qr' ? 'QR Code' : 'Barcode'}`}
                </Button>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {patients.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-gray-500">
              <p>No patient records found.</p>
              <p className="text-sm">Add patients to generate QR codes or barcodes.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {(qrCodeDataURL || barcodeDataURL) && (
        <Card>
          <CardHeader>
            <CardTitle>Generated {codeType === 'qr' ? 'QR Code' : 'Barcode'}</CardTitle>
            <CardDescription>
              {codeType === 'qr' ? 'QR code' : 'Barcode'} for {selectedPatient?.firstName} {selectedPatient?.lastName}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center p-4 bg-white rounded-lg border">
              <img 
                src={qrCodeDataURL || barcodeDataURL} 
                alt={`Generated ${codeType === 'qr' ? 'QR Code' : 'Barcode'}`} 
                className="max-w-full h-auto max-h-64 md:max-h-80"
              />
            </div>
            <div className="flex flex-col md:flex-row gap-2">
              <Button onClick={handleDownloadCode} className="flex-1 h-11 md:h-10 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg font-semibold">
                📥 Download {codeType === 'qr' ? 'QR Code' : 'Barcode'}
              </Button>
              <Button 
                onClick={() => {
                  setQrCodeDataURL("");
                  setBarcodeDataURL("");
                }} 
                variant="outline" 
                className="flex-1 h-11 md:h-10 border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-semibold"
              >
                🔄 Generate Another
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QRGenerator;