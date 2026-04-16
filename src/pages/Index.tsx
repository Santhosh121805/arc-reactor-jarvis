import cyberpunkBg from "@/assets/cyberpunk-bg.jpg";
import HolographicCore from "@/components/HolographicCore";
import UserInputPanel from "@/components/UserInputPanel";
import JarvisAnalysisPanel from "@/components/JarvisAnalysisPanel";
import VoiceCallPanel from "@/components/VoiceCallPanel";
import AudioWaveform from "@/components/AudioWaveform";
import BackgroundEffects from "@/components/BackgroundEffects";
import StatusBar from "@/components/StatusBar";

const Index = () => {
  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col">
      {/* Background image */}
      <div className="fixed inset-0 z-0">
        <img src={cyberpunkBg} alt="" className="w-full h-full object-cover opacity-30" width={1920} height={1080} />
        <div className="absolute inset-0 bg-background/70" />
      </div>
      <BackgroundEffects />
      
      {/* Top status bar */}
      <div className="relative z-10 pt-4 pb-2">
        <StatusBar />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="flex items-center gap-8 max-w-7xl w-full">
          {/* Left panel - User Input */}
          <div className="flex-shrink-0">
            <UserInputPanel />
          </div>

          {/* Center core */}
          <div className="flex-1 flex justify-center">
            <HolographicCore />
          </div>

          {/* Right panels - Analysis + Voice */}
          <div className="flex flex-col gap-4 flex-shrink-0">
            <JarvisAnalysisPanel />
            <VoiceCallPanel />
          </div>
        </div>
      </div>

      {/* Bottom waveform */}
      <div className="relative z-10 pb-6 flex justify-center px-4">
        <AudioWaveform />
      </div>
    </div>
  );
};

export default Index;
