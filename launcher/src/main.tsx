import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import type { LauncherUpdaterStatus } from './types/sixm';

declare global {
  interface Window {
    sixm?: {
      master: () => Promise<{ ok: boolean; servers: unknown[] }>;
      probe: (address: string) => Promise<any>;
      launch: (payload: any) => Promise<any>;
      saveServer: (server: unknown) => Promise<any>;
      hostStatus: () => Promise<any>;
      hostStart: (payload: any) => Promise<any>;
      hostStop: () => Promise<any>;
      discordRpc: (payload: unknown) => Promise<any>;
      getSettings: () => Promise<any>;
      setSettings: (settings: unknown) => Promise<any>;
      checkForUpdates: () => Promise<LauncherUpdaterStatus>;
      updaterStatus: () => Promise<LauncherUpdaterStatus>;
      installUpdate: () => Promise<{ ok: boolean; error?: string }>;
      onUpdaterStatus: (callback: (status: LauncherUpdaterStatus) => void) => () => void;
    };
  }
}

if (window.sixm) {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith('/api/sixm')) return nativeFetch(input, init);
    const method = (init?.method || 'GET').toUpperCase();
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    let data: any;
    const parsed = new URL(url, 'http://localhost');
    if (parsed.pathname === '/api/sixm/master') data = await window.sixm!.master();
    else if (parsed.pathname === '/api/sixm/probe') data = await window.sixm!.probe(parsed.searchParams.get('address') || '');
    else if (parsed.pathname === '/api/sixm/launch') data = await window.sixm!.launch(body);
    else if (parsed.pathname === '/api/sixm/servers') data = await window.sixm!.saveServer(body);
    else if (parsed.pathname === '/api/sixm/host/status') data = await window.sixm!.hostStatus();
    else if (parsed.pathname === '/api/sixm/host/start') data = await window.sixm!.hostStart(body);
    else if (parsed.pathname === '/api/sixm/host/stop') data = await window.sixm!.hostStop();
    else if (parsed.pathname === '/api/sixm/discord-rpc') data = method === 'POST'
      ? await window.sixm!.discordRpc(body)
      : { ok: true, payload: null };
    else data = { ok: false, error: 'Неизвестный IPC-маршрут' };
    return new Response(JSON.stringify(data), {
      status: data?.ok === false ? 400 : 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
}

createRoot(document.getElementById('root')!).render(<App />);
