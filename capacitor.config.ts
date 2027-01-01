import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.strengthos.app",
  appName: "StrengthOS",
  webDir: "out",
  ios: {
    contentInset: "never",
  },
  server: {
    androidScheme: "https",
  },
};

export default config;
