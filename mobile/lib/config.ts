import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = "8000";
let cachedUrl: string | undefined;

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
  let url: string;

  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    url = envUrl;
  } else if (Platform.OS === "android" && !Constants.isDevice) {
    url = `http://10.0.2.2:${API_PORT}`;
  } else {
    const metroHost = getMetroHost();
    if (metroHost) {
      url = `http://${metroHost}:${API_PORT}`;
    } else {
      url = envUrl ?? `http://localhost:${API_PORT}`;
    }
  }

  cachedUrl = url;
  return url;
}

export function getApiDisplayUrl(): string {
  return getApiUrl();
}
