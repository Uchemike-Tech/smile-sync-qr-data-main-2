
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PatientForm from "@/components/PatientForm";
import PatientDashboard from "@/components/PatientDashboard";
import QRManager from "@/components/QRManager";
import { PWAStatus } from "@/components/PWAStatus";
import { FileText, QrCode, Database, Import, Stethoscope, Heart, Shield, Activity } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResponsiveContainer } from "@/components/ui/responsive-container";

const Index = () => {
  const [activeTab, setActiveTab] = useState("register");
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-emerald-200 sticky top-0 z-50">
        <ResponsiveContainer className="py-4 md:py-6">
          <div className="flex items-center space-x-3 md:space-x-4">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-2 md:p-3 rounded-xl flex-shrink-0 shadow-lg">
              <Stethoscope className="h-6 w-6 md:h-8 md:w-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl md:text-3xl font-bold bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-transparent">
                Dental-Care Manager
              </h1>
              <p className="text-xs md:text-base text-emerald-600 font-medium">Professional Patient Data Management System</p>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <div className="flex items-center space-x-1 bg-emerald-100 px-3 py-1.5 rounded-full">
                <Heart className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">Medical Grade</span>
              </div>
              <div className="flex items-center space-x-1 bg-teal-100 px-3 py-1.5 rounded-full">
                <Shield className="h-4 w-4 text-teal-600" />
                <span className="text-sm font-medium text-teal-700">Secure</span>
              </div>
            </div>
          </div>
        </ResponsiveContainer>
      </header>

      {/* Main Content */}
      <main>
        <ResponsiveContainer className="py-4 md:py-8">
          {/* PWA Status */}
          <PWAStatus />
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 md:space-y-6">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-white/80 backdrop-blur-sm shadow-lg border border-emerald-200 rounded-xl p-1">
              <TabsTrigger 
                value="register" 
                className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50"
              >
                <FileText className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs md:text-sm text-center leading-tight font-medium">{isMobile ? "Register" : "Patient Registration"}</span>
              </TabsTrigger>
              <TabsTrigger 
                value="dashboard" 
                className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50"
              >
                <Database className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs md:text-sm text-center leading-tight font-medium">Records</span>
              </TabsTrigger>
              <TabsTrigger 
                value="qr-manager" 
                className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50"
              >
                <QrCode className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs md:text-sm text-center leading-tight font-medium">QR</span>
              </TabsTrigger>
              <TabsTrigger 
                value="import-export" 
                className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg py-3 md:py-2 rounded-lg transition-all duration-200 hover:bg-emerald-50"
              >
                <Import className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs md:text-sm text-center leading-tight font-medium">Import</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="register" className="space-y-4 md:space-y-6">
              <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-emerald-200 rounded-2xl overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 md:py-6">
                  <CardTitle className="flex items-center space-x-3 text-lg md:text-xl">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <FileText className="h-5 w-5 md:h-6 md:w-6" />
                    </div>
                    <span>Patient Registration</span>
                  </CardTitle>
                  <CardDescription className="text-emerald-100 text-sm md:text-base">
                    Enter patient information to create a new medical record
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4 md:pt-6 bg-gradient-to-br from-white to-emerald-50/30">
                  <PatientForm />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="dashboard" className="space-y-4 md:space-y-6">
              <PatientDashboard />
            </TabsContent>

            <TabsContent value="qr-manager" className="space-y-4 md:space-y-6">
              <QRManager />
            </TabsContent>

            <TabsContent value="import-export" className="space-y-4 md:space-y-6">
              <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-emerald-200 rounded-2xl overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white py-4 md:py-6">
                  <CardTitle className="flex items-center space-x-3 text-lg md:text-xl">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Import className="h-5 w-5 md:h-6 md:w-6" />
                    </div>
                    <span>Data Import/Export</span>
                  </CardTitle>
                  <CardDescription className="text-teal-100 text-sm md:text-base">
                    Import and export patient data from Excel files
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4 md:pt-6 bg-gradient-to-br from-white to-teal-50/30">
                  <PatientDashboard />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </ResponsiveContainer>
      </main>
    </div>
  );
};

export default Index;
