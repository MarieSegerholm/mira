import { useEffect } from "react";
import MiraChat from "@/components/MiraChat";
import { initHostBridge } from "@/lib/hostBridge";

export default function Widget() {
  useEffect(() => {
    initHostBridge();
  }, []);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="p-4">
        <MiraChat isWidget={true} />
      </div>
    </div>
  );
}
