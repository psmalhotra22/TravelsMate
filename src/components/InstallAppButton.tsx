
import { Download, Smartphone, CheckCircle2 } from "lucide-react";
import { usePWAInstall } from "../PWAInstallContext";
import "../App.css";

export default function InstallAppButton() {
  const {
    canInstall,
    isInstalled,
    installApp,
  } = usePWAInstall();

  const handleInstall = async () => {
    if (!canInstall) return;

    try {
      const result = await installApp();

      if (result === "accepted") {
        console.log("TravelMate installation accepted");
      }
    } catch (error) {
      console.error("Installation failed:", error);
    }
  };

  if (isInstalled) {
    return (
      <div className="install-app-installed">
        <CheckCircle2 size={18} />
        TravelMate is installed
      </div>
    );
  }

  // Show the button only when the browser can install the app.
  if (!canInstall) {
    return null;
  }

  return (
    <button
      type="button"
      className="install-app-button"
      onClick={handleInstall}
    >
      <Smartphone size={20} />
      <span>Install TravelMate App</span>
      <Download size={18} />
    </button>
  );
}
