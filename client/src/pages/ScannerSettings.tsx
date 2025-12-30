import { useState, useEffect } from 'react';
import { Settings, Scan, Volume2, Smartphone, Zap, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { loadScannerSettings, saveScannerSettings, playBeep, triggerVibration, type ScannerSettings as ScannerSettingsType } from '@/lib/scannerSettings';
import { PageBanner } from "@/components/PageBanner";

export default function ScannerSettings() {
  const [settings, setSettings] = useState<ScannerSettingsType>(loadScannerSettings());

  useEffect(() => {
    // Load settings on mount
    setSettings(loadScannerSettings());
  }, []);

  const handleSettingChange = (key: keyof ScannerSettingsType, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    saveScannerSettings(newSettings);
    toast.success('Paramètre mis à jour');
  };

  const handleFormatToggle = (format: string) => {
    const newFormats = settings.acceptedFormats.includes(format)
      ? settings.acceptedFormats.filter(f => f !== format)
      : [...settings.acceptedFormats, format];
    
    const newSettings = { ...settings, acceptedFormats: newFormats };
    setSettings(newSettings);
    saveScannerSettings(newSettings);
    toast.success('Formats mis à jour');
  };

  const testBeep = () => {
    playBeep();
    toast.success('Son de test joué');
  };

  const testVibration = () => {
    triggerVibration();
    toast.success('Vibration de test déclenchée');
  };

  const resetToDefaults = () => {
    const defaultSettings: ScannerSettingsType = {
      beepEnabled: true,
      vibrationEnabled: true,
      autoAdvance: false,
      validateFormat: true,
      acceptedFormats: ['EAN13', 'EAN8', 'CODE128', 'CODE39', 'UPC'],
    };
    setSettings(defaultSettings);
    saveScannerSettings(defaultSettings);
    toast.success('Paramètres réinitialisés');
  };

  const barcodeFormats = [
    { id: 'EAN13', name: 'EAN-13', description: '13 chiffres avec somme de contrôle' },
    { id: 'EAN8', name: 'EAN-8', description: '8 chiffres avec somme de contrôle' },
    { id: 'CODE128', name: 'CODE128', description: 'Alphanumérique, longueur variable' },
    { id: 'CODE39', name: 'CODE39', description: 'Alphanumérique avec caractères spéciaux' },
    { id: 'UPC', name: 'UPC-A', description: '12 chiffres (standard américain)' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-r from-indigo-700 to-indigo-600 overflow-hidden">
        <img
          src="/images/scanner-settings.jpg"
          alt="Paramètres du scanner"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative h-full flex flex-col justify-center items-center text-white px-4">
          <Settings className="w-16 h-16 mb-4" />
          <h1 className="text-4xl font-bold mb-2">Paramètres du Scanner</h1>
          <p className="text-xl text-indigo-200">Configurez le comportement du scanner de codes-barres</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto py-8">
          <PageBanner imageSrc="/scanner-settings-banner.jpg" alt="Page Banner" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Feedback Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="w-5 h-5" />
                Retour d'information
              </CardTitle>
              <CardDescription>
                Configurez les notifications sonores et haptiques lors du scan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Beep Sound */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="beep">Son de confirmation</Label>
                  <p className="text-sm text-muted-foreground">
                    Émettre un bip lors d'un scan réussi
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={testBeep}
                    disabled={!settings.beepEnabled}
                  >
                    Tester
                  </Button>
                  <Switch
                    id="beep"
                    checked={settings.beepEnabled}
                    onCheckedChange={(checked) => handleSettingChange('beepEnabled', checked)}
                  />
                </div>
              </div>

              {/* Vibration */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="vibration">Vibration</Label>
                  <p className="text-sm text-muted-foreground">
                    Vibrer lors d'un scan réussi (mobile uniquement)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={testVibration}
                    disabled={!settings.vibrationEnabled}
                  >
                    Tester
                  </Button>
                  <Switch
                    id="vibration"
                    checked={settings.vibrationEnabled}
                    onCheckedChange={(checked) => handleSettingChange('vibrationEnabled', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Behavior Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Comportement
              </CardTitle>
              <CardDescription>
                Configurez le comportement automatique du scanner
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Auto-advance */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="autoAdvance">Avancement automatique</Label>
                  <p className="text-sm text-muted-foreground">
                    Passer automatiquement au champ suivant après un scan
                  </p>
                </div>
                <Switch
                  id="autoAdvance"
                  checked={settings.autoAdvance}
                  onCheckedChange={(checked) => handleSettingChange('autoAdvance', checked)}
                />
              </div>

              {/* Format Validation */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="validateFormat">Validation de format</Label>
                  <p className="text-sm text-muted-foreground">
                    Vérifier que les codes scannés correspondent aux formats acceptés
                  </p>
                </div>
                <Switch
                  id="validateFormat"
                  checked={settings.validateFormat}
                  onCheckedChange={(checked) => handleSettingChange('validateFormat', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Accepted Formats */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5" />
                Formats acceptés
              </CardTitle>
              <CardDescription>
                Sélectionnez les formats de codes-barres que vous souhaitez accepter
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {barcodeFormats.map((format) => (
                  <div
                    key={format.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      settings.acceptedFormats.includes(format.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => handleFormatToggle(format.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{format.name}</h3>
                          {settings.acceptedFormats.includes(format.id) && (
                            <Badge variant="default" className="text-xs">Actif</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{format.description}</p>
                      </div>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        settings.acceptedFormats.includes(format.id)
                          ? 'border-primary bg-primary'
                          : 'border-border'
                      }`}>
                        {settings.acceptedFormats.includes(format.id) && (
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Reset Button */}
          <Card className="lg:col-span-2">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1">Réinitialiser les paramètres</h3>
                  <p className="text-sm text-muted-foreground">
                    Restaurer tous les paramètres à leurs valeurs par défaut
                  </p>
                </div>
                <Button variant="outline" onClick={resetToDefaults}>
                  Réinitialiser
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Card */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scan className="w-5 h-5" />
              À propos des scanners de codes-barres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>
                <strong>Scanner USB:</strong> Les scanners USB fonctionnent automatiquement en arrière-plan. 
                Ils simulent la saisie au clavier et envoient le code suivi de la touche Entrée.
              </p>
              <p>
                <strong>Scanner caméra:</strong> Utilisez le bouton "Scanner" pour ouvrir la caméra et scanner 
                visuellement les codes-barres. Assurez-vous d'autoriser l'accès à la caméra.
              </p>
              <p>
                <strong>Validation de format:</strong> Lorsqu'elle est activée, le système vérifie que les codes 
                scannés correspondent aux formats acceptés et calcule les sommes de contrôle pour EAN et UPC.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
