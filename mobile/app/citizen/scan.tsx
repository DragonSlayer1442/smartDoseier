import { Redirect } from "expo-router";

/** Skano u hoq — qytetari sheh dosjet pas login me NID te tab-i Dosja. */
export default function ScanScreen() {
  return <Redirect href="/citizen/track" />;
}
