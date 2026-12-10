
import type { SupabaseClient } from '@supabase/supabase-js';

type Booking = {
  id: string;
  protocol: string;
  passenger_name: string;
  origin: string;
  destination: string;
  status: string;
};

type Trip = {
  id: string;
  booking_id: string;
  share_token: string;
  status: 'in_progress' | 'completed';
  started_at: string;
  ended_at?: string | null;
  current_lat?: number | null;
  current_lng?: number | null;
  distance_km?: number | null;
  last_location_at?: string | null;
};

const formatDate = (value?: string | null): string => {
  if (!value) return '—';
  return new Date(value).toLocaleString('pt-BR');
};

const formatDistance = (value?: number | null): string =>
  `${Number(value || 0).toFixed(2).replace('.', ',')} km`;

const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char] || char);

const shareUrl = (token: string): string => {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('corrida', token);
  return url.toString();
};

const mapUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps?q=${lat},${lng}`;

let gpsWatchId: number | null = null;
let gpsTripId: string | null = null;
let lastGpsSent = 0;

function stopGps(): void {
  if (gpsWatchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(gpsWatchId);
  }
  gpsWatchId = null;
  gpsTripId = null;
}

function startGps(
  client: SupabaseClient,
  tripId: string,
  message: (value: string) => void
): void {
  if (!navigator.geolocation) {
    message('Este dispositivo não oferece suporte à localização GPS.');
    return;
  }

  stopGps();
  gpsTripId = tripId;
  lastGpsSent = 0;

  message('Solicitando autorização para acessar a localização...');

  gpsWatchId = navigator.geolocation.watchPosition(
    async position => {
      if (gpsTripId !== tripId) return;

      const now = Date.now();
      if (now - lastGpsSent < 8000) return;
      lastGpsSent = now;

      const { latitude, longitude, accuracy } = position.coords;

      if (accuracy > 50) {
        message(`GPS com precisão baixa (${Math.round(accuracy)} m). Aguardando sinal melhor...`);
        return;
      }

      const { error } = await client.rpc('update_trip_location', {
        p_trip_id: tripId,
        p_lat: latitude,
        p_lng: longitude,
        p_accuracy_m: accuracy
      });

      if (error) {
        message(`Erro ao atualizar GPS: ${error.message}`);
        return;
      }

      message(`Localização atualizada. Precisão: ${Math.round(accuracy)} m.`);
    },
    error => {
      const messages: Record<number, string> = {
        1: 'Permissão de localização negada. Autorize o GPS no navegador.',
        2: 'Não foi possível obter a localização do dispositivo.',
        3: 'Tempo esgotado ao tentar obter a localização.'
      };
      message(messages[error.code] || error.message);
    },
    {
      enableHighAccuracy: true,
      maximumAge: 3000,
      timeout: 20000
    }
  );
}

async function renderPublicTrip(
  client: SupabaseClient,
  app: HTMLElement,
  token: string
): Promise<void> {
  stopGps();

  app.innerHTML = `
    <main style="max-width:760px;margin:35px auto;padding:22px;color:#f5f5f5;background:#111;border:1px solid #b89445;border-radius:16px;font-family:Arial,sans-serif">
      <h1 style="color:#d5b15c">NI TRANSPORTES</h1>
      <h2>Acompanhamento da viagem</h2>
      <p id="public-trip-status">Consultando localização da corrida...</p>
      <div id="public-trip-details">Aguarde...</div>
      <div id="public-trip-map" style="margin-top:18px"></div>
      <p style="color:#aaa;font-size:13px;margin-top:22px">A localização depende do GPS e da conexão com a internet do motorista.</p>
    </main>
  `;

  const statusEl = app.querySelector<HTMLElement>('#public-trip-status');
  const detailsEl = app.querySelector<HTMLElement>('#public-trip-details');
  const mapEl = app.querySelector<HTMLElement>('#public-trip-map');

  let stopped = false;

  const refresh = async () => {
    if (stopped) return;

    const { data, error } = await client.rpc('get_public_trip', {
      p_share_token: token
    });

    if (error || !data) {
      if (statusEl) statusEl.textContent = 'Não foi possível localizar esta corrida. Verifique o link.';
      if (detailsEl) detailsEl.textContent = '';
      if (mapEl) mapEl.innerHTML = '';
      return;
    }

    const trip = Array.isArray(data) ? data[0] : data;

    if (!trip) {
      if (statusEl) statusEl.textContent = 'Corrida não encontrada.';
      return;
    }

    const completed = trip.status === 'completed';
    if (statusEl) {
      statusEl.textContent = completed
        ? 'Esta viagem foi finalizada.'
        : 'Viagem em andamento — localização atualizada automaticamente.';
    }

    if (detailsEl) {
      detailsEl.innerHTML = `
        <p><strong>Início:</strong> ${escapeHtml(formatDate(trip.started_at))}</p>
        <p><strong>Distância registrada:</strong> ${escapeHtml(formatDistance(trip.distance_km))}</p>
        <p><strong>Última atualização:</strong> ${escapeHtml(formatDate(trip.last_location_at))}</p>
        ${completed ? `<p><strong>Encerramento:</strong> ${escapeHtml(formatDate(trip.ended_at))}</p>` : ''}
      `;
    }

    if (
      mapEl &&
      trip.current_lat !== null &&
      trip.current_lat !== undefined &&
      trip.current_lng !== null &&
      trip.current_lng !== undefined
    ) {
      const lat = Number(trip.current_lat);
      const lng = Number(trip.current_lng);

      mapEl.innerHTML = `
        <iframe
          title="Localização da viagem"
          src="https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed"
          width="100%"
          height="320"
          style="border:0;border-radius:12px"
          loading="lazy"
          allowfullscreen>
        </iframe>
        <p><a href="${mapUrl(lat, lng)}" target="_blank" rel="noopener" style="color:#d5b15c">Abrir localização no Google Maps</a></p>
      `;
    } else if (mapEl) {
      mapEl.innerHTML = '<p>Aguardando a primeira localização do motorista...</p>';
    }

    if (completed) stopped = true;
  };

  await refresh();
  const timer = window.setInterval(() => {
    if (stopped) {
      window.clearInterval(timer);
      return;
    }
    void refresh();
  }, 8000);
}

async function loadAdminTrips(
  client: SupabaseClient,
  panel: HTMLElement
): Promise<void> {
  const list = panel.querySelector<HTMLElement>('#trip-list');
  if (!list) return;

  list.innerHTML = '<p>Carregando corridas...</p>';

  const [tripsResult, bookingsResult] = await Promise.all([
    client.rpc('get_admin_trips'),
    client
      .from('bookings')
      .select('id,protocol,passenger_name,origin,destination,status')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
  ]);

  if (tripsResult.error) {
    list.innerHTML = `<p style="color:#ff7777">Erro ao carregar corridas: ${escapeHtml(tripsResult.error.message)}</p>`;
    return;
  }

  if (bookingsResult.error) {
    list.innerHTML = `<p style="color:#ff7777">Erro ao carregar agendamentos: ${escapeHtml(bookingsResult.error.message)}</p>`;
    return;
  }

  const trips: Trip[] = Array.isArray(tripsResult.data)
    ? tripsResult.data
    : [];

  const bookings: Booking[] = bookingsResult.data || [];
  const activeTrips = trips.filter(trip => trip.status === 'in_progress');

  const bookingOptions = bookings.map(booking => `
    <option value="${escapeHtml(booking.id)}">
      ${escapeHtml(booking.protocol)} — ${escapeHtml(booking.passenger_name)}
    </option>
  `).join('');

  const tripCards = activeTrips.map(trip => {
    const booking = bookings.find(item => item.id === trip.booking_id);
    const lat = trip.current_lat;
    const lng = trip.current_lng;
    const locationLink =
      lat !== null && lat !== undefined &&
      lng !== null && lng !== undefined
        ? `<a href="${mapUrl(Number(lat), Number(lng))}" target="_blank" rel="noopener" style="color:#d5b15c">Ver no mapa</a>`
        : 'Aguardando GPS';

    return `
      <article style="background:#1b1b1b;border:1px solid #6f592c;border-radius:12px;padding:15px;margin:12px 0">
        <h3 style="color:#d5b15c;margin-top:0">Corrida em andamento</h3>
        <p><strong>Protocolo:</strong> ${escapeHtml(booking?.protocol || trip.booking_id)}</p>
        <p><strong>Passageiro:</strong> ${escapeHtml(booking?.passenger_name || '—')}</p>
        <p><strong>Trajeto:</strong> ${escapeHtml(booking?.origin || '—')} → ${escapeHtml(booking?.destination || '—')}</p>
        <p><strong>Início:</strong> ${escapeHtml(formatDate(trip.started_at))}</p>
        <p><strong>Distância GPS:</strong> ${escapeHtml(formatDistance(trip.distance_km))}</p>
        <p><strong>Localização:</strong> ${locationLink}</p>
        <p><strong>Última atualização:</strong> ${escapeHtml(formatDate(trip.last_location_at))}</p>
        <button type="button" data-finish-trip="${escapeHtml(trip.id)}" style="background:#a33;color:white;border:0;padding:11px 16px;border-radius:8px;cursor:pointer">
          Finalizar corrida
        </button>
        <button type="button" data-share-trip="${escapeHtml(trip.share_token)}" style="background:#b89445;color:#111;border:0;padding:11px 16px;border-radius:8px;cursor:pointer;margin-left:7px">
          Compartilhar acompanhamento
        </button>
      </article>
    `;
  }).join('');

  list.innerHTML = `
    <div style="margin-bottom:20px;padding:15px;background:#1b1b1b;border-radius:12px">
      <h3 style="color:#d5b15c;margin-top:0">Iniciar uma viagem</h3>
      <label for="trip-booking-select">Agendamento aprovado</label>
      <select id="trip-booking-select" style="display:block;width:100%;padding:12px;margin:8px 0;background:#292929;color:white;border:1px solid #777;border-radius:8px">
        <option value="">Selecione o agendamento</option>
        ${bookingOptions}
      </select>
      <button type="button" id="trip-start-button" style="background:#b89445;color:#111;border:0;padding:12px 18px;border-radius:8px;cursor:pointer">
        Iniciar corrida e GPS
      </button>
      <p id="trip-message" style="color:#d5b15c"></p>
    </div>
    <h3 style="color:#d5b15c">Corridas em andamento (${activeTrips.length})</h3>
    ${tripCards || '<p>Nenhuma corrida em andamento.</p>'}
  `;

  const startButton = panel.querySelector<HTMLButtonElement>('#trip-start-button');
  const select = panel.querySelector<HTMLSelectElement>('#trip-booking-select');
  const message = panel.querySelector<HTMLElement>('#trip-message');

  startButton?.addEventListener('click', async () => {
    const bookingId = select?.value;
    if (!bookingId) {
      if (message) message.textContent = 'Selecione um agendamento aprovado.';
      return;
    }

    startButton.disabled = true;
    if (message) message.textContent = 'Iniciando corrida...';

    const { data, error } = await client.rpc('start_trip', {
      p_booking_id: bookingId
    });

    if (error) {
      if (message) message.textContent = `Não foi possível iniciar: ${error.message}`;
      startButton.disabled = false;
      return;
    }

    const trip = Array.isArray(data) ? data[0] : data;
    if (!trip?.id) {
      if (message) message.textContent = 'A corrida foi iniciada, mas não recebemos o identificador.';
      startButton.disabled = false;
      return;
    }

    startGps(client, trip.id, value => {
      if (message) message.textContent = value;
    });

    if (message) message.textContent = 'Corrida iniciada. Solicitando localização GPS...';
    await loadAdminTrips(client, panel);
  });

  panel.querySelectorAll<HTMLButtonElement>('[data-finish-trip]').forEach(button => {
    button.addEventListener('click', async () => {
      const tripId = button.dataset.finishTrip;
      if (!tripId) return;

      if (!window.confirm('Deseja realmente finalizar esta corrida?')) return;

      button.disabled = true;
      const { error } = await client.rpc('finish_trip', {
        p_trip_id: tripId
      });

      if (error) {
        window.alert(`Erro ao finalizar corrida: ${error.message}`);
        button.disabled = false;
        return;
      }

      if (gpsTripId === tripId) stopGps();

      window.alert('Corrida finalizada. A quilometragem GPS foi sincronizada com o agendamento.');
      await loadAdminTrips(client, panel);
    });
  });

  panel.querySelectorAll<HTMLButtonElement>('[data-share-trip]').forEach(button => {
    button.addEventListener('click', async () => {
      const token = button.dataset.shareTrip;
      if (!token) return;

      const url = shareUrl(token);
      const messageText = `Acompanhe minha viagem com a NI Transportes: ${url}`;
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(messageText)}`;

      window.open(whatsappUrl, '_blank', 'noopener');
    });
  });
}

export function initTripTracking(
  client: SupabaseClient,
  app: HTMLElement
): void {
  const token = new URLSearchParams(window.location.search).get('corrida');

  if (token) {
    void renderPublicTrip(client, app, token);
    return;
  }

  const attachPanel = () => {
    const host = app.querySelector<HTMLElement>('#admin-content');
    if (!host || host.querySelector('#ni-trip-tracking')) return;

    const panel = document.createElement('section');
    panel.id = 'ni-trip-tracking';
    panel.style.cssText = 'margin:24px 0;padding:18px;background:#101010;color:#f5f5f5;border:1px solid #b89445;border-radius:14px';

    panel.innerHTML = `
      <h2 style="color:#d5b15c;margin-top:0">Rastreamento de viagens</h2>
      <p>Inicie uma corrida para registrar a localização GPS, acompanhar a distância e compartilhar o trajeto com familiares.</p>
      <div id="trip-list"><p>Carregando rastreamento...</p></div>
    `;

    host.appendChild(panel);
    void loadAdminTrips(client, panel);
  };

  attachPanel();

  const observer = new MutationObserver(() => attachPanel());
  observer.observe(app, {
    childList: true,
    subtree: true
  });
}
