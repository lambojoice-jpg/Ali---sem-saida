/**
 * Utilitário de Notificações Sonoras e Push para a Loja Sem Saída
 * Sintetiza áudio nativo cristalino via Web Audio API (sem atrasos ou falhas de rede)
 * e gerencia notificações do sistema operacional / PWA.
 */

import { Order } from '../types';
import { formatKwanza } from '../config/storeConfig';

const STORAGE_SOUND_ENABLED = 'semsaida_admin_sound_enabled';

export function isSoundNotificationEnabled(): boolean {
  try {
    const val = localStorage.getItem(STORAGE_SOUND_ENABLED);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setSoundNotificationEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_SOUND_ENABLED, String(enabled));
  } catch {
    // ignore
  }
}

/**
 * Sintetiza um som luxuoso de sino/caixa registradora ("Cha-Ching" / Chime)
 * Utiliza osciladores matemáticos com curvas de decaimento harmónico perfeito.
 */
export function playCashRegisterChime(): void {
  if (!isSoundNotificationEnabled()) return;

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // Primeiro acorde brilhante (Frequências de campainha dourada)
    const tones = [
      { freq: 1046.5, gain: 0.25, time: 0, dur: 0.4 },     // C6
      { freq: 1318.51, gain: 0.25, time: 0.08, dur: 0.4 },  // E6
      { freq: 1567.98, gain: 0.3, time: 0.16, dur: 0.6 },   // G6
      { freq: 2093.0, gain: 0.35, time: 0.24, dur: 0.8 },   // C7 (Ding agudo da caixa registradora)
    ];

    tones.forEach(({ freq, gain, time, dur }) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + time);

      gainNode.gain.setValueAtTime(0.001, now + time);
      gainNode.gain.exponentialRampToValueAtTime(gain, now + time + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + dur);
    });
  } catch (error) {
    console.warn('Erro ao reproduzir alerta sonoro:', error);
  }
}

/**
 * Solicita permissão para notificações nativas push no navegador/celular
 */
export async function requestPushNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return await Notification.requestPermission();
}

/**
 * Emite notificação de sistema para nova encomenda recebida
 */
export function sendOrderSystemNotification(order: Order): void {
  // 1. Toca o alerta sonoro instantâneo
  playCashRegisterChime();

  // 2. Se as notificações do sistema estiverem concedidas, exibe no ecrã/telemóvel
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const notif = new Notification(`🎉 Nova Encomenda Recebida! ${order.orderNumber}`, {
        body: `Cliente: ${order.customer.name} (${order.customer.zoneName})\nValor: ${formatKwanza(order.total)}`,
        icon: 'https://www.image2url.com/r2/default/images/1788807750099-5840d2cc-6a5e-4fb6-aec5-d299a07fdcd1.jpg',
        badge: 'https://www.image2url.com/r2/default/images/1788807750099-5840d2cc-6a5e-4fb6-aec5-d299a07fdcd1.jpg',
        tag: `order-${order.id}`,
      });

      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    } catch (e) {
      console.warn('Erro ao disparar notificação push:', e);
    }
  }
}
