"use client";
import { useEffect, useState } from "react";
import axios from "axios";

interface ScriptItem {
  imagePrompt: string;
  contentText: string;
}

interface Scene {
  image: string;
  text: string;
}

export default function GenerateVideoClient() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("AI in agriculture");
  const [ffmpeg, setFFmpeg] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const loadFFmpeg = async () => {
      try {
        const { FFmpeg } = await import('@ffmpeg/ffmpeg');
        const ffmpegInstance = new FFmpeg();
        ffmpegInstance.on('log', ({ message }) => console.log(message));
        
        // Try multiple CDN sources in order of reliability
        const cdnOptions = [
          // UNPKG (usually more reliable) - correct UMD paths
          {
            coreURL: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.js",
            wasmURL: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.wasm"
          },
          // JSDelivr backup - correct UMD paths
          {
            coreURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.js",
            wasmURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/ffmpeg-core.wasm"
          },
          // Older version as final fallback
          {
            coreURL: "https://unpkg.com/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js",
            wasmURL: "https://unpkg.com/@ffmpeg/core@0.11.0/dist/ffmpeg-core.wasm"
          }
        ];

        let loaded = false;
        let lastError = null;

        for (const option of cdnOptions) {
          try {
            console.log(`Attempting to load FFmpeg from: ${option.coreURL}`);
            await ffmpegInstance.load(option);
            loaded = true;
            console.log('✅ FFmpeg loaded successfully!');
            break;
          } catch (err) {
            console.warn(`❌ Failed to load from: ${option.coreURL}`, err);
            lastError = err;
          }
        }

        if (!loaded) {
          throw new Error(`All CDN options failed. Last error: ${lastError}`);
        }

        setFFmpeg(ffmpegInstance);
      } catch (err) {
        console.error("FFmpeg failed to load", err);
        setError("Failed to load video processing library. Please check your internet connection and try again.");
      }
    };

    loadFFmpeg();
  }, []);

  if (!mounted) return null;

  const generateVideo = async (scenes: Scene[]) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d')!;
    const frameFiles: string[] = [];

    for (let i = 0; i < scenes.length; i++) {
      const { image, text } = scenes[i];
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(`Failed to load image: ${image}`);
        img.src =`/api/image_proxy?url=${encodeURIComponent(image)}`;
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
        const y = startY + j * lineHeight;
        ctx.strokeText(lines[j], canvas.width / 2, y);
        ctx.fillText(lines[j], canvas.width / 2, y);
      }

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to create blob from canvas'));
        }, 'image/png', 1.0)
      );

      const buffer = new Uint8Array(await blob.arrayBuffer());
      const fileName = `frame_${String(i).padStart(4, '0')}.png`;
      await ffmpeg.writeFile(fileName, buffer);
      frameFiles.push(fileName);
    }

    const inputText = frameFiles.map(f => `file '${f}'\nduration 3`).join('\n') + '\n';
    await ffmpeg.writeFile("input.txt", new TextEncoder().encode(inputText));

    await ffmpeg.exec([
      "-f", "concat",
      "-safe", "0",
      "-i", "input.txt",
      "-vsync", "vfr",
      "-pix_fmt", "yuv420p",
      "-r", "25",
      "-c:v", "libx264",
      "-preset", "medium",
      "-crf", "23",
      "output.mp4"
    ]);

    const videoData = await ffmpeg.readFile("output.mp4");
    const videoBlob = new Blob([videoData], { type: "video/mp4" });
    const finalUrl = URL.createObjectURL(videoBlob);

    // cleanup
    for (const f of frameFiles) await ffmpeg.deleteFile(f);
    await ffmpeg.deleteFile("input.txt");
    await ffmpeg.deleteFile("output.mp4");

    return finalUrl;
  };

  const onGenerate = async () => {
    if (!ffmpeg) {
      setError("FFmpeg not ready");
      return;
    }

    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      // Updated prompt to get structured data
      const scriptRes = await axios.post('/api/video_template', {
        messages: [
          { 
            role: "user", 
            content:prompt
          }
        ]
      });

      console.log("Script response:", scriptRes.data);
      
      let script: ScriptItem[];
      
      // Handle different response formats
      if (typeof scriptRes.data.script === 'string') {
        // Try to parse JSON from string
        try {
          script = JSON.parse(scriptRes.data.script);
        } catch {
          throw new Error("Invalid script format received");
        }
      } else if (Array.isArray(scriptRes.data)) {
        // Fixed: scriptRes.data is already the array, don't access .script
        script = scriptRes.data;
      } else if (scriptRes.data.script && Array.isArray(scriptRes.data.script)) {
        // Handle case where script is a property containing an array
        script = scriptRes.data.script;
      } else {
        throw new Error("Unexpected script format received");
      }

      if (!script || !script.length) throw new Error("No script generated");

      // Validate script structure
      const validScript = script.filter(item => 
        item && 
        typeof item.imagePrompt === 'string' && 
        typeof item.contentText === 'string' &&
        item.imagePrompt.trim() && 
        item.contentText.trim()
      );

      if (validScript.length === 0) {
        throw new Error("No valid script items found");
      }

      const scenes: Scene[] = [];

for (const item of validScript) {
  try {
    const imgRes = await axios.post('/api/image_template', { 
      prompt: item.imagePrompt 
    });
    console.log("Image generation response:", imgRes.data.imageUrl.final_result);
    const images = imgRes.data.imageUrl.final_result|| [];  // get all generated images

    if (!images.length) {
      throw new Error(`No images returned for: ${item.imagePrompt}`);
    }

    for (const img of images) {
      scenes.push({
        image: img.thumb,
        text: item.contentText,  // same text for all
      });
    }

  } catch (imgErr) {
    console.error("Image generation error:", imgErr);
    continue;
  }
}


      const video = await generateVideo(scenes);
      setVideoUrl(video);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Video generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = `video-${Date.now()}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setError(null);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Text-to-Video Generator (No Hook)</h1>

      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={loading}
        className="w-full px-4 py-2 border rounded mb-4"
        placeholder="Enter your topic (e.g. AI in agriculture)"
      />

      <button
        onClick={onGenerate}
        disabled={loading || !prompt.trim()}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate Video"}
      </button>

      {videoUrl && (
        <div className="mt-6">
          <video controls className="w-full max-w-2xl rounded shadow">
            <source src={videoUrl} type="video/mp4" />
          </video>

          <div className="flex gap-4 mt-4">
            <button
              onClick={handleDownload}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Download
            </button>
            <button
              onClick={handleReset}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Reset
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-red-600 mt-4">{error}</p>}
    </div>
  );
}