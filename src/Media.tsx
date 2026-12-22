import { useState } from 'react';
import { fixUrl } from './api';

// дефолтный файл берётся из public, если ссылки нет или она не открылась
export const Photo = ({ url, alt }: { url?: string; alt: string }) => {
  const [broken, setBroken] = useState<string>();
  const src = url && url !== broken ? fixUrl(url) : '/default-photo.png';
  return <img className="photo" src={src} alt={alt} onError={() => setBroken(url)} />;
};

export const Video = ({ url, muted }: { url?: string; muted: boolean }) => {
  const [broken, setBroken] = useState<string>();
  const src = url && url !== broken ? fixUrl(url) : '/default_video.mp4';
  return <video key={src} className="video" src={src} autoPlay loop playsInline muted={muted} onError={() => setBroken(url)} />;
};