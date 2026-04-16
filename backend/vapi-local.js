/**
 * Local Vapi Implementation
 * Works without CDN - uses Web Audio API + Backend integration
 */

class VapiLocal {
  constructor() {
    this.config = null;
    this.mediaRecorder = null;
    this.audioContext = null;
    this.stream = null;
    this.isRecording = false;
    this.chunks = [];
  }

  init(config) {
    console.log('✅ Vapi Local initialized with config:', config);
    this.config = config;
    
    // Verify API key
    if (!config.apiKey) {
      console.error('❌ No API key provided');
      if (config.onError) {
        config.onError(new Error('No API key provided'));
      }
    }
  }

  async start(options = {}) {
    console.log('📞 Starting voice call...');
    
    try {
      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.chunks = [];

      this.mediaRecorder.ondataavailable = (e) => {
        this.chunks.push(e.data);
      };

      this.mediaRecorder.onstop = async () => {
        console.log('🎤 Recording stopped, sending to backend...');
        const audioBlob = new Blob(this.chunks, { type: 'audio/wav' });
        
        // Send to backend for processing
        try {
          const formData = new FormData();
          formData.append('audio', audioBlob);
          formData.append('apiKey', this.config.apiKey);

          const response = await fetch('http://localhost:3001/api/vapi/process-audio', {
            method: 'POST',
            body: formData,
          });

          const data = await response.json();
          
          if (data.response) {
            console.log('🤖 Response:', data.response);
            if (this.config.onMessage) {
              this.config.onMessage(data.response);
            }

            // Play response audio if available
            if (data.audioUrl) {
              const audio = new Audio(data.audioUrl);
              audio.play().catch(e => console.error('Audio play error:', e));
            }
          }
        } catch (err) {
          console.error('❌ Backend processing error:', err);
          if (this.config.onError) {
            this.config.onError(err);
          }
        }
      };

      this.isRecording = true;
      this.mediaRecorder.start();
      
      if (this.config.onCall) {
        this.config.onCall();
      }

      console.log('✅ Recording started, listening...');
      
      // Auto-stop after 30 seconds or user can click stop
      setTimeout(() => {
        if (this.isRecording) {
          this.stop();
        }
      }, 30000);

    } catch (err) {
      console.error('❌ Microphone access denied:', err);
      if (this.config.onError) {
        this.config.onError(err);
      }
    }
  }

  stop() {
    console.log('📞 Stopping voice call...');
    this.isRecording = false;

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }

    if (this.config.onCallEnd) {
      this.config.onCallEnd();
    }

    console.log('✅ Call ended');
  }
}

// Expose globally
window.Vapi = new VapiLocal();
console.log('✅ Local Vapi loaded and available on window.Vapi');
