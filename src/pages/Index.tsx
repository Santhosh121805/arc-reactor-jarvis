import HolographicCore from "@/components/HolographicCore";
import UserInputPanel from "@/components/UserInputPanel";
import JarvisAnalysisPanel from "@/components/JarvisAnalysisPanel";
import AudioWaveform from "@/components/AudioWaveform";
import BackgroundEffects from "@/components/BackgroundEffects";
import StatusBar from "@/components/StatusBar";

const Index = () => {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex flex-col">
      <BackgroundEffects />
      
      {/* Top status bar */}
      <div className="relative z-10 pt-4 pb-2">
        <StatusBar />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="flex items-center gap-8 max-w-6xl w-full">
          {/* Left panel */}
          <div className="flex-shrink-0">
            <UserInputPanel />
          </div>

          {/* Center core */}
          <div className="flex-1 flex justify-center">
            <HolographicCore />
          </div>

          {/* Right panel */}
          <div className="flex-shrink-0">
            <JarvisAnalysisPanel />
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
