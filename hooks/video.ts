import { useEffect, useState } from "react";

export const useVideoGenerator = () => {
  const [ffmpeg, setFFmpeg] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadFFmpeg = async () => {
      try {
        const { FFmpeg } = await import('@ffmpeg/ffmpeg');
        const { fetchFile } = await import('@ffmpeg/util');

        const ffmpegInstance = new FFmpeg();
ffmpegInstance.on('log', ({ message }) => console.log(message));

await ffmpegInstance.load({
  coreURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/ffmpeg-core.js",
  wasmURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/ffmpeg-core.wasm"
});


        ffmpegInstance.on('log', ({ message }) => {
          console.log(message);
        });

        await ffmpegInstance.load();
        setFFmpeg(ffmpegInstance);
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to load FFmpeg:", err);
        setError("Failed to load FFmpeg library. Please try again.");
        setIsLoading(false);
      }
    };

    loadFFmpeg();
  }, []);

  const generateVideo = async (scenes: { image: string; text: string }[]) => {
    if (!ffmpeg) throw new Error("FFmpeg not initialized");

    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d")!;
    const frameFiles: string[] = [];

    for (let i = 0; i < scenes.length; i++) {
      const { image, text } = scenes[i];
      const img = new Image();
      img.crossOrigin = "anonymous";

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(`Failed to load image: ${image}`);
        img.src = image;
      });

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 6;

      const words = text.split(' ');
      const lines: string[] = [];
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine + (currentLine ? ' ' : '') + word;
        const metrics = ctx.measureText(testLine);
        if (metrics.width > canvas.width - 100 && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) lines.push(currentLine);

      const lineHeight = 60;
      const startY = canvas.height - (lines.length * lineHeight) - 40;

      for (let j = 0; j < lines.length; j++) {
        const y = startY + (j * lineHeight);
        ctx.strokeText(lines[j], canvas.width / 2, y);
        ctx.fillText(lines[j], canvas.width / 2, y);
      }

      const frameBlob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => resolve(blob!), 'image/png', 1.0);
      });

      const buffer = new Uint8Array(await frameBlob.arrayBuffer());
      const fileName = `frame_${String(i).padStart(4, '0')}.png`;
      await ffmpeg.writeFile(fileName, buffer);
      frameFiles.push(fileName);
    }

    const inputTxt = frameFiles.map(f => `file '${f}'\nduration 3`).join('\n') + `\n`;
    await ffmpeg.writeFile("input.txt", new TextEncoder().encode(inputTxt));

    await ffmpeg.exec([
      '-f', 'concat',
      '-safe', '0',
      '-i', 'input.txt',
      '-vsync', 'vfr',
      '-pix_fmt', 'yuv420p',
      '-r', '25',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '23',
      'output.mp4'
    ]);

    const output = await ffmpeg.readFile('output.mp4');
    const blob = new Blob([output], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);

    // Clean up
    for (const f of frameFiles) await ffmpeg.deleteFile(f);
    await ffmpeg.deleteFile('input.txt');
    await ffmpeg.deleteFile('output.mp4');

    return url;
  };

  return {
    generateVideo,
    isLoading,
    error,
    isReady: !isLoading && !error && ffmpeg !== null,
  };
};
