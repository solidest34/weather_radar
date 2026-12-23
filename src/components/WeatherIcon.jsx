import { Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning } from 'lucide-react';

export default function WeatherIcon({ code, size = 40 }) {
  let Icon = Cloud;
  if (code === 0) Icon = Sun;
  else if (code <= 2) Icon = CloudSun;
  else if ([45, 48].includes(code)) Icon = CloudFog;
  else if (code >= 51 && code <= 57) Icon = CloudDrizzle;
  else if ((code >= 71 && code <= 77) || [85, 86].includes(code)) Icon = CloudSnow;
  else if (code >= 95) Icon = CloudLightning;
  else if (code >= 61) Icon = CloudRain;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}
