
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

interface PWAInstallContextType {
  canInstall: boolean;
  isInstalled: boolean;
  installApp: () => Promise<
    "accepted" | "dismissed" | "unavailable"
  >;
}

const PWAInstallContext =
  createContext<PWAInstallContextType | undefined>(
    undefined
  );

export function PWAInstallProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);

  const [isInstalled, setIsInstalled] =
    useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();

      setInstallPrompt(
        event as InstallPromptEvent
      );
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    if (
      window.matchMedia(
        "(display-mode: standalone)"
      ).matches
    ) {
      setIsInstalled(true);
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt
    );

    window.addEventListener(
      "appinstalled",
      handleAppInstalled
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );

      window.removeEventListener(
        "appinstalled",
        handleAppInstalled
      );
    };
  }, []);

  const installApp = async () => {
  if (!installPrompt) {
    return "unavailable" as const;
  }

  const promptEvent = installPrompt;

  // The install prompt can only be used once.
  setInstallPrompt(null);

  await promptEvent.prompt();

  const result = await promptEvent.userChoice;

  return result.outcome;
};

  return (
    <PWAInstallContext.Provider
      value={{
        canInstall: Boolean(installPrompt),
        isInstalled,
        installApp,
      }}
    >
      {children}
    </PWAInstallContext.Provider>
  );
}

export function usePWAInstall() {
  const context = useContext(PWAInstallContext);

  if (!context) {
    throw new Error(
      "usePWAInstall must be used inside PWAInstallProvider"
    );
  }

  return context;
}
