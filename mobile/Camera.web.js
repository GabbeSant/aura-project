// O leitor web do SDK 54 busca o decodificador em uma CDN. Para a demonstração
// local, inclua o decodificador no bundle e processe os quadros só no navegador.
import React, { useEffect, useRef } from 'react';
import jsQR from 'jsqr';

export function useScannerPermission() {
  // No navegador, getUserMedia solicita a permissão ao montar o vídeo.
  return { blocked: false, canStart: async () => Boolean(navigator.mediaDevices?.getUserMedia) };
}

export function CameraView({ facing, onBarcodeScanned, onMountError, style }) {
  const video = useRef(null);
  const scan = useRef(onBarcodeScanned);
  scan.current = onBarcodeScanned;
  useEffect(() => {
    const player = video.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let stream;
    let interval;
    let active = true;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing === 'back' ? 'environment' : 'user' },
          audio: false,
        });
        if (!active) return stop();
        player.srcObject = stream;
        await player.play();
        if (!active) return stop();
        interval = setInterval(() => {
          if (!player.videoWidth || !player.videoHeight) return;
          canvas.width = Math.min(player.videoWidth, 720);
          canvas.height = Math.round((canvas.width * player.videoHeight) / player.videoWidth);
          const { width, height } = canvas;
          ctx.drawImage(player, 0, 0, width, height);
          const code = jsQR(ctx.getImageData(0, 0, width, height).data, width, height);
          if (code) scan.current({ data: code.data });
        }, 300);
      } catch {
        stop();
        if (active) onMountError();
      }
    }
    start();
    return () => {
      active = false;
      clearInterval(interval);
      stop();
      player.srcObject = null;
    };
  }, [facing]);
  return (
    <video
      ref={video}
      muted
      playsInline
      style={{ ...style, objectFit: 'contain', backgroundColor: '#11072b', borderRadius: 20 }}
    />
  );
}
