export class AudioNotification {
  private audio: HTMLAudioElement | null = null;

  constructor() {
    // Create a simple beep sound using Web Audio API
    this.createBeepSound();
  }

  private createBeepSound() {
    try {
      // Create a simple beep using data URL
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800; // 800 Hz beep
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
      
      // Alternative: Use a simple audio file or data URL
      this.audio = new Audio();
      // Simple beep sound data URL (short beep)
      this.audio.src = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApKn93lzXkpBSOBzvLZiCEcB";
    } catch (error) {
      console.warn("Audio context not supported:", error);
    }
  }

  async play() {
    try {
      if (this.audio) {
        this.audio.currentTime = 0;
        await this.audio.play();
      } else {
        // Fallback beep using system
        console.log("🔔 MEDICATION REMINDER!");
      }
    } catch (error) {
      console.warn("Could not play audio:", error);
    }
  }

  setVolume(volume: number) {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
    }
  }
}

export const audioNotification = new AudioNotification();
