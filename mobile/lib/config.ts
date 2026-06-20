import Constants from "expo-constants";

let cachedUrl: string | null = null;

/** Resolve API URL — localhost fails on physical devices; use Metro host IP in dev */
export function getApiUrl(): string {
  if (cachedUrl) return cachedUrl;

  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    cachedUrl = envUrl.replace(/\/$/, "");
    return cachedUrl;
  }

  const hostUri = Constants.expoConfig?.hostUri ?? Constants.linkingUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      cachedUrl = `http://${host}:8000`;
      return cachedUrl;
    }
  }

  cachedUrl = envUrl?.replace(/\/$/, "") ?? "http://localhost:8000";
  return cachedUrl;
}

export function getApiDisplayUrl(): string {
  return getApiUrl();
}
