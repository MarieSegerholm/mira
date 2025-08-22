import { useEffect } from "react";
import MiraChat from "@/components/MiraChat";
import { initHostBridge } from "@/lib/hostBridge";

export default function Widget() {
  const urlParams = new URLSearchParams(window.location.search);
  const theme = urlParams.get("theme") ?? "auto";
  const greeting = urlParams.get("greeting") ?? "Hej! Vad vill du ha hjälp med just nu?";
  const mic = (urlParams.get("mic") ?? "on") === "on";
  const tts = (urlParams.get("tts") ?? "on") === "on"; // <-- NYTT

  useEffect(() => { 
    initHostBridge(); 
  }, []);

  return (
    <div style={{ background: "transparent" }} className="w-full h-dvh">
      <MiraChat greeting={greeting} mic={mic} tts={tts} isWidget={true} /> {/* <-- NYTT */}
    </div>
  );
}
