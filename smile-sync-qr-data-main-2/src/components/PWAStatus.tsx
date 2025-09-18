import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Download, Smartphone, Wifi, WifiOff, Check } from 'lucide-react';
import { usePWA } from '@/hooks/usePWA';
import { useToast } from '@/hooks/use-toast';

export const PWAStatus = () => {
  const { isInstalled, isOnline, canInstall, installPWA } = usePWA();
  const { toast } = useToast();
  const [isInstalling, setIsInstalling] = useState(false);

  const handleInstall = async () => {
    if (!canInstall) return;
    
    setIsInstalling(true);
    
    try {
      const success = await installPWA();
      
      if (success) {
        toast({
          title: "App Installed Successfully! 🎉",
          description: "You can now access the app from your home screen and use it offline.",
        });
      }
    } catch (error) {
      toast({
        title: "Installation Failed",
        description: "Unable to install the app. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <Card className="mb-4">
      <CardContent className="pt-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-green-600" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-600" />
              )}
              <Badge variant={isOnline ? "default" : "destructive"}>
                {isOnline ? "Online" : "Offline"}
              </Badge>
            </div>
            
            {isInstalled && (
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-blue-600" />
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  <Check className="h-3 w-3 mr-1" />
                  App Installed
                </Badge>
              </div>
            )}
          </div>

          {canInstall && !isInstalled && (
            <Button
              onClick={handleInstall}
              disabled={isInstalling}
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              {isInstalling ? "Installing..." : "Install App"}
            </Button>
          )}
        </div>

        {!isOnline && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-md">
            <p className="text-sm text-amber-800">
              ⚡ You're offline, but you can still use the app! Data will sync when you're back online.
            </p>
          </div>
        )}

        {isInstalled && (
          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800">
              📱 Great! The app is installed and ready for offline use. Access it directly from your home screen.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};