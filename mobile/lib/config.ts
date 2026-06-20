import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = "8080";
let cachedUrl: string | null = null;

function parseHost(uri: string | undefined | null): string | null {
  if (!uri) return null;
  const withoutScheme = uri.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  const host = withoutScheme.split(":")[0]?.split("/")[0];
  if (!host || host === "localhost" || host === "127.0.0.1") return null;
  return host;
}

function getMetroHost(): string | null {
  const c = Constants as typeof Constants & {
    manifest?: { debuggerHost?: string };
    manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } };
    expoGoConfig?: { debuggerHost?: string };
  };

  return (
    parseHost(Constants.expoConfig?.hostUri) ??
    parseHost(Constants.linkingUri) ??
    parseHost(c.expoGoConfig?.debuggerHost) ??
    parseHost(c.manifest?.debuggerHost) ??
    parseHost(c.manifest2?.extra?.expoGo?.debuggerHost)
  );
}

/** Resolve API URL — localhost on a phone means the phone itself, not your PC */
export function getApiUrl(): string {
  if (cachedUrl) return cachedUrl;

  const envUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    cachedUrl = envUrl;
    return cachedUrl;
  }

  if (Platform.OS === "android" && !Constants.isDevice) {
    cachedUrl = `http://10.0.2.2:${API_PORT}`;
    return cachedUrl;
  }

  const metroHost = getMetroHost();
  if (metroHost) {
    cachedUrl = `http://${metroHost}:${API_PORT}`;
    return cachedUrl;
  }

  if (Platform.OS === "web" || (Platform.OS === "ios" && !Constants.isDevice)) {
    cachedUrl = envUrl ?? `http://localhost:${API_PORT}`;
    return cachedUrl;
  }

  cachedUrl = envUrl ?? `http://localhost:${API_PORT}`;
  return cachedUrl;
}

export function getApiDisplayUrl(): string {
  return getApiUrl();
}
