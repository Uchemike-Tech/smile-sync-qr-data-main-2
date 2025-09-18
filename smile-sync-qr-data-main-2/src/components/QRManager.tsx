
import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QrCode, FileText, Scan, Barcode, Activity, Zap } from "lucide-react";
import QRScanner from "@/components/QRScanner";
import QRGenerator from "@/components/QRGenerator";

const QRManager = () => {
  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2 rounded-full shadow-lg">
          <Activity className="h-5 w-5" />
          <span className="font-semibold">QR & Barcode Management</span>
        </div>
        <p className="text-emerald-600 text-sm mt-2 font-medium">Professional scanning and generation tools</p>
      </div>
      
      <Tabs defaultValue="scan" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-white/80 backdrop-blur-sm shadow-lg border border-emerald-200 rounded-xl p-1">
          <TabsTrigger value="scan" className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50">
            <Scan className="h-4 w-4 flex-shrink-0" />
            <span className="text-xs md:text-sm text-center leading-tight font-medium">Scan QR</span>
          </TabsTrigger>
          <TabsTrigger value="scan-barcode" className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50">
            <Barcode className="h-4 w-4 flex-shrink-0" />
            <span className="text-xs md:text-sm text-center leading-tight font-medium">Scan Barcode</span>
          </TabsTrigger>
          <TabsTrigger value="generate-qr" className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50">
            <QrCode className="h-4 w-4 flex-shrink-0" />
            <span className="text-xs md:text-sm text-center leading-tight font-medium">Generate QR</span>
          </TabsTrigger>
          <TabsTrigger value="generate-barcode" className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50">
            <Zap className="h-4 w-4 flex-shrink-0" />
            <span className="text-xs md:text-sm text-center leading-tight font-medium">Generate Barcode</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scan" className="space-y-4">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-emerald-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 md:py-6">
              <CardTitle className="flex items-center space-x-3 text-lg md:text-xl">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Scan className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <span>QR Code Scanner</span>
              </CardTitle>
              <CardDescription className="text-emerald-100 text-sm md:text-base">
                Scan QR codes to retrieve patient information instantly
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 md:pt-6 bg-gradient-to-br from-white to-emerald-50/30">
              <QRScanner codeType="qr" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scan-barcode" className="space-y-4">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-emerald-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white py-4 md:py-6">
              <CardTitle className="flex items-center space-x-3 text-lg md:text-xl">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Barcode className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <span>Barcode Scanner</span>
              </CardTitle>
              <CardDescription className="text-teal-100 text-sm md:text-base">
                Scan barcodes to retrieve patient information instantly
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 md:pt-6 bg-gradient-to-br from-white to-teal-50/30">
              <QRScanner codeType="barcode" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate-qr" className="space-y-4">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-emerald-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 md:py-6">
              <CardTitle className="flex items-center space-x-3 text-lg md:text-xl">
                <div className="p-2 bg-white/20 rounded-lg">
                  <QrCode className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <span>QR Code Generator</span>
              </CardTitle>
              <CardDescription className="text-emerald-100 text-sm md:text-base">
                Select a patient and generate their professional QR code
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 md:pt-6 bg-gradient-to-br from-white to-emerald-50/30">
              <QRGenerator codeType="qr" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate-barcode" className="space-y-4">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-emerald-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white py-4 md:py-6">
              <CardTitle className="flex items-center space-x-3 text-lg md:text-xl">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Zap className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <span>Barcode Generator</span>
              </CardTitle>
              <CardDescription className="text-teal-100 text-sm md:text-base">
                Select a patient and generate their compact barcode
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 md:pt-6 bg-gradient-to-br from-white to-teal-50/30">
              <QRGenerator codeType="barcode" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default QRManager;
