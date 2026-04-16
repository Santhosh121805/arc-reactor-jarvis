import { motion } from "framer-motion";
import { useState } from "react";
import { useVapi } from "@/hooks/useVapi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const vapiPublicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY || "";

const VoiceCallPanel = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [callType, setCallType] = useState<"web" | "phone">("web");

  const {
    isCallActive,
    isCallLoading,
    error,
    callDuration,
    callTranscript,
    volume,
    startPhoneCall,
    startWebCall,
    endCall,
    clearError,
    clearTranscript,
  } = useVapi({
    publicKey: vapiPublicKey,
  });

  const handleStartCall = async () => {
    clearError();
    clearTranscript();

    if (callType === "web") {
      await startWebCall();
    } else {
      if (!phoneNumber.trim()) {
        return;
      }
      await startPhoneCall(phoneNumber);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (!vapiPublicKey) {
    return (
      <motion.div
        className="glass-panel rounded-lg p-4 w-full max-w-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <span className="font-display text-base tracking-[0.3em] text-yellow-500">
            VOICE INTEGRATION
          </span>
        </div>
        <div className="text-sm text-muted-foreground">
          ⚠ Vapi not configured. Set <code className="bg-background/50 px-1 rounded">VITE_VAPI_PUBLIC_KEY</code> in .env.local to enable voice calls.
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="glass-panel rounded-lg p-4 w-full max-w-md"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.7 }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <motion.div
          className="w-2 h-2 rounded-full"
          style={{
            background: isCallActive ? "#ef4444" : "#10b981",
          }}
          animate={{
            boxShadow: isCallActive
              ? [
                  "0 0 8px rgb(239 68 68 / 0.5)",
                  "0 0 20px rgb(239 68 68 / 0.8)",
                  "0 0 8px rgb(239 68 68 / 0.5)",
                ]
              : [
                  "0 0 8px rgb(16 185 139 / 0.5)",
                  "0 0 12px rgb(16 185 139 / 0.6)",
                ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-display text-base tracking-[0.3em] text-primary">
          VOICE CALL
        </span>
        {isCallActive && (
          <span className="text-xs font-mono-jarvis text-red-400 ml-auto">
            {formatDuration(callDuration)}
          </span>
        )}
      </div>

      {/* Status */}
      <div className="mb-3 p-2 bg-background/50 rounded text-xs font-mono-jarvis">
        {isCallActive ? (
          <span className="text-green-400">● CALL ACTIVE</span>
        ) : isCallLoading ? (
          <span className="text-yellow-400">⟳ CONNECTING...</span>
        ) : (
          <span className="text-muted-foreground">○ READY</span>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-3 p-2 bg-red-500/10 border border-red-500/30 rounded text-xs text-red-400 font-mono-jarvis">
          {error}
        </div>
      )}

      {/* Call Controls */}
      {!isCallActive && (
        <div className="space-y-3 mb-3">
          {/* Call Type Toggle */}
          <div className="flex gap-2">
            <Button
              variant={callType === "web" ? "default" : "outline"}
              size="sm"
              onClick={() => setCallType("web")}
              disabled={isCallLoading}
              className="flex-1 text-xs"
            >
              Web Call
            </Button>
            <Button
              variant={callType === "phone" ? "default" : "outline"}
              size="sm"
              onClick={() => setCallType("phone")}
              disabled={isCallLoading}
              className="flex-1 text-xs"
            >
              Phone Call
            </Button>
          </div>

          {/* Phone Number Input */}
          {callType === "phone" && (
            <Input
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isCallLoading}
              className="bg-background/50 border-primary/30 text-foreground placeholder:text-muted-foreground text-xs"
            />
          )}

          {/* Start Call Button */}
          <Button
            onClick={handleStartCall}
            disabled={
              isCallLoading ||
              (callType === "phone" && !phoneNumber.trim())
            }
            className="w-full"
          >
            {isCallLoading ? "Connecting..." : `Start ${callType === "web" ? "Web" : "Phone"} Call`}
          </Button>
        </div>
      )}

      {/* Active Call Controls */}
      {isCallActive && (
        <div className="space-y-3 mb-3">
          {/* Volume Indicator */}
          <div className="flex items-center gap-2">
            <div className="text-xs font-mono-jarvis text-muted-foreground">VOL:</div>
            <div className="flex-1 h-2 bg-background/50 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
                animate={{ width: `${Math.min(100, volume * 100)}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </div>

          {/* End Call Button */}
          <Button
            onClick={endCall}
            variant="destructive"
            className="w-full"
          >
            End Call
          </Button>
        </div>
      )}

      {/* Transcript */}
      {callTranscript.length > 0 && (
        <div className="border-t border-border/30 pt-3">
          <div className="text-xs font-display tracking-widest text-muted-foreground mb-2">
            TRANSCRIPT ({callTranscript.length})
          </div>
          <Textarea
            value={callTranscript.join("\n")}
            readOnly
            className="text-xs font-mono-jarvis bg-background/50 border-primary/20 h-24"
          />
          {isCallActive === false && callTranscript.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearTranscript}
              className="w-full mt-2 text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default VoiceCallPanel;
