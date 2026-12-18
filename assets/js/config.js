/* Site configuration.
   Loqma demo recording: put a YouTube link (https://www.youtube.com/watch?v=...) or a video file path
   (for example "/assets/video/loqma-demo.mp4") here. Leave it empty to show the gallery only. */
window.SITE_CONFIG = {
  loqmaVideo: 'https://youtu.be/YYvUHqAyeWc',
  // "Incoming call" in Contact: Answer opens a WhatsApp chat. The number is stored
  // reversed (country code, then number) so it never sits in the page as plain text.
  // Leave n empty to hide the call.
  whatsapp: { cc: '02', n: '4723901901' }
};
