
import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QrCode, FileText } from "lucide-react";
import QRScanner from "@/components/QRScanner";
import QRGenerator from "@/components/QRGenerator";

const QRManager = () => {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="scan" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="scan" className="flex items-center space-x-2">
            <QrCode className="h-4 w-4" />
            <span>Scan QR</span>
          </TabsTrigger>
          <TabsTrigger value="scan-barcode" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Scan Barcode</span>
          </TabsTrigger>
          <TabsTrigger value="generate-qr" className="flex items-center space-x-2">
            <QrCode className="h-4 w-4" />
            <span>Generate QR</span>
          </TabsTrigger>
          <TabsTrigger value="generate-barcode" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Generate Barcode</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scan" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="h-5 w-5 text-blue-600" />
                <span>QR Code Scanner</span>
              </CardTitle>
              <CardDescription>
                Scan QR codes to retrieve patient information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QRScanner codeType="qr" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scan-barcode" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-green-600" />
                <span>Barcode Scanner</span>
              </CardTitle>
              <CardDescription>
                Scan barcodes to retrieve patient information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QRScanner codeType="barcode" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate-qr" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="h-5 w-5 text-blue-600" />
                <span>QR Code Generator</span>
              </CardTitle>
              <CardDescription>
                Select a patient and generate their QR code
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QRGenerator codeType="qr" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate-barcode" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-green-600" />
                <span>Barcode Generator</span>
              </CardTitle>
              <CardDescription>
                Select a patient and generate their barcode
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QRGenerator codeType="barcode" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default QRManager;
