
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PatientForm from "@/components/PatientForm";
import PatientDashboard from "@/components/PatientDashboard";
import QRManager from "@/components/QRManager";
import { PWAStatus } from "@/components/PWAStatus";
import { FileText, QrCode, Database, Import } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResponsiveContainer } from "@/components/ui/responsive-container";

const Index = () => {
  const [activeTab, setActiveTab] = useState("register");
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <ResponsiveContainer className="py-4 md:py-6">
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className="bg-blue-600 p-1.5 md:p-2 rounded-lg flex-shrink-0">
              <FileText className="h-6 w-6 md:h-8 md:w-8 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-3xl font-bold text-gray-900">Dental-Care Manager</h1>
              <p className="text-xs md:text-base text-gray-600">Patient Data Management System</p>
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
            <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm">
              <TabsTrigger 
                value="register" 
                className="flex items-center space-x-1 md:space-x-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <FileText className="h-4 w-4" />
                <span className="text-xs md:text-sm">{isMobile ? "Register" : "Patient Registration"}</span>
              </TabsTrigger>
              <TabsTrigger 
                value="dashboard" 
                className="flex items-center space-x-1 md:space-x-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <Database className="h-4 w-4" />
                <span className="text-xs md:text-sm">Records</span>
              </TabsTrigger>
              <TabsTrigger 
                value="qr-manager" 
                className="flex items-center space-x-1 md:space-x-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <QrCode className="h-4 w-4" />
                <span className="text-xs md:text-sm">QR</span>
              </TabsTrigger>
              <TabsTrigger 
                value="import-export" 
                className="flex items-center space-x-1 md:space-x-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <Import className="h-4 w-4" />
                <span className="text-xs md:text-sm">Import</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="register" className="space-y-4 md:space-y-6">
              <Card>
                <CardHeader className="py-3 md:py-6">
                  <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
                    <FileText className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
                    <span>Patient Registration</span>
                  </CardTitle>
                  <CardDescription>
                    Enter patient information to create a new record
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-3 md:pt-4">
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
              <Card>
                <CardHeader className="py-4 md:py-6">
                  <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
                    <Import className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
                    <span>Data Import/Export</span>
                  </CardTitle>
                  <CardDescription>
                    Import and export patient data from Excel files
                  </CardDescription>
                </CardHeader>
                <CardContent>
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
