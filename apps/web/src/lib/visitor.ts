// The visitor's device, read from the browser's user agent, so the team can see on each lead
// whether it came from an iPhone, an Android phone or a computer. Only the device and browser
// are kept: no IP address and nothing that identifies the person.
type HeaderReader = { get(name: string): string | null };

export function visitorDevice(h: HeaderReader): string | null {
  const ua = h.get("user-agent") ?? "";
  if (!ua) return null;

  const device = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua)) ? "iPad"
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet")
    : /Windows/.test(ua) ? "Windows computer"
    : /Macintosh|Mac OS X/.test(ua) ? "Mac"
    : /CrOS/.test(ua) ? "Chromebook"
    : /Linux/.test(ua) ? "Linux computer"
    : "Unknown device";

  const browser = /Instagram/.test(ua) ? "Instagram app"
    : /FBAN|FBAV|FB_IAB/.test(ua) ? "Facebook app"
    : /TikTok|musical_ly|BytedanceWebview/.test(ua) ? "TikTok app"
    : /Snapchat/.test(ua) ? "Snapchat app"
    : /LinkedInApp/.test(ua) ? "LinkedIn app"
    : /GSA\//.test(ua) ? "Google app"
    : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /Edg\//.test(ua) ? "Edge"
    : /OPR\/|Opera/.test(ua) ? "Opera"
    : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /CriOS|Chrome\//.test(ua) ? "Chrome"
    : /Safari\//.test(ua) ? "Safari"
    : null;

  return browser ? `${device} · ${browser}` : device;
}
