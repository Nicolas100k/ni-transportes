import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import './style.css';
import { initTripTracking } from './trip-tracking';

const env = import.meta.env as Record<string,string>;
const supabaseUrl = env.VITE_SUPABASE_URL || '';
const supabaseKey = env.VITE_SUPABASE_ANON_KEY || '';
const whatsapp = (env.VITE_WHATSAPP || '5519995971739').replace(/\D/g,'');
const configured = Boolean(supabaseUrl && supabaseKey && supabaseUrl.startsWith('https://'));
const supabase: SupabaseClient | null = configured ? createClient(supabaseUrl,supabaseKey) : null;
const app = document.querySelector<HTMLDivElement>('#app')!;

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;',
  '<':'&lt;',
  '>':'&gt;',
  '"':'&quot;',
  "'":'&#39;'
}[c]!));

const statusNames: Record<string,string> = {
  pending:'Em cotação',
  approved:'Aprovada',
  cancelled:'Cancelada',
  in_progress:'Aprovada',
  completed:'Concluída'
};

function statusGroup(status:string):string {
  if(status === 'in_progress' || status === 'completed') return 'approved';
  return status;
}

function money(value:number):string {
  return value.toLocaleString('pt-BR',{
    style:'currency',
    currency:'BRL',
    maximumFractionDigits:2
  });
}

function monthKey(date:Date):string {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
}

function formatDate(value:string):string {
  if(!value) return 'Não informado';
  const parts = value.slice(0,10).split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : value;
}

function formatTime(value:string):string {
  return String(value || '').slice(0,5) || 'Não informado';
}

type Receipt = {
  id:string;
  receipt_number:number;
  booking_id:string;
  protocol:string | null;
  service_type:string | null;
  passenger_name:string;
  passenger_phone:string | null;
  origin:string;
  destination:string;
  travel_date:string;
  travel_time:string;
  distance_km:number | null;
  fare_amount:number;
  payment_method:string;
  driver_name:string;
  vehicle:string;
  vehicle_color:string;
  issued_at:string;
};

function receiptNumber(receipt:Receipt):string {
  const year = new Date(receipt.issued_at).getFullYear();
  return `NI-REC-${year}-${String(receipt.receipt_number).padStart(6,'0')}`;
}

function receiptHtml(receipt:Receipt):string {
  const numero = receiptNumber(receipt);
  const emitido = new Date(receipt.issued_at).toLocaleString('pt-BR');
  const distancia = receipt.distance_km !== null && receipt.distance_km !== undefined
    ? `${Number(receipt.distance_km).toLocaleString('pt-BR')} km`
    : 'Não informada';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Recibo ${esc(numero)} - NI Transportes</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;padding:35px;background:#e9e9e9;font-family:Arial,Helvetica,sans-serif;color:#222}
  .receipt{position:relative;overflow:hidden;max-width:800px;min-height:950px;margin:0 auto;background:#fff;padding:42px 48px;border:1px solid #d5c18a;box-shadow:0 8px 35px #0002}
  .receipt:before{content:"";position:absolute;inset:0;background-image:url('/EBADC07B-2E44-43B2-96B2-C3021BFF3ABA.png');background-repeat:no-repeat;background-position:center 55%;background-size:90%;opacity:.085;pointer-events:none}
  .content{position:relative;z-index:1}
  .top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;border-bottom:4px solid #c5a45c;padding-bottom:22px}
  .brand{font-size:28px;font-weight:900;letter-spacing:1px;color:#111}
  .brand span{color:#ad8739}
  .slogan{font-size:10px;letter-spacing:2px;color:#666;margin-top:7px}
  .tag{background:#171717;color:#e4c77f;padding:10px 14px;font-size:11px;font-weight:bold;letter-spacing:1px}
  h1{text-align:center;font-size:25px;letter-spacing:3px;margin:34px 0 8px;color:#171717}
  .subtitle{text-align:center;color:#777;font-size:12px;margin-bottom:28px}
  .number{display:flex;justify-content:space-between;gap:15px;background:#f6f2e8;border-left:4px solid #bd9a4e;padding:14px 17px;margin-bottom:24px}
  .number strong{color:#98752f}
  .section{margin:22px 0}
  .section-title{font-size:11px;letter-spacing:1.5px;font-weight:bold;color:#9b7938;border-bottom:1px solid #dfd4b9;padding-bottom:8px;margin-bottom:13px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:15px 25px}
  .field small{display:block;color:#888;font-size:10px;text-transform:uppercase;letter-spacing:.7px;margin-bottom:5px}
  .field strong{display:block;font-size:13px;line-height:1.5;overflow-wrap:anywhere}
  .route{background:#faf8f2;border:1px solid #e6ddc8;padding:17px}
  .route-line{font-size:14px;font-weight:bold;line-height:1.7}
  .route-arrow{text-align:center;color:#b08b42;font-size:20px;margin:5px}
  .amount{margin:28px 0;background:#171717;color:white;padding:22px;text-align:center}
  .amount small{display:block;color:#d8c28e;font-size:11px;letter-spacing:2px;margin-bottom:8px}
  .amount strong{font-size:32px;color:#f0d48c}
  .payment{display:inline-block;padding:9px 15px;background:#f5f0e4;border:1px solid #d9c89e;font-weight:bold;color:#705522;font-size:12px}
  .signature{margin-top:65px;display:grid;grid-template-columns:1fr 1fr;gap:35px}
  .sign-line{border-top:1px solid #777;text-align:center;padding-top:9px;font-size:11px;color:#555}
  .footer{border-top:1px solid #ddd;margin-top:35px;padding-top:17px;text-align:center;color:#777;font-size:10px;line-height:1.7}
  .print-actions{max-width:800px;margin:18px auto;display:flex;justify-content:center;gap:12px}
  .print-actions button{border:0;border-radius:6px;padding:13px 22px;font-weight:bold;cursor:pointer}
  .print-button{background:#b18b42;color:#111}
  .close-button{background:#222;color:white}
  @media print{
    @page{size:A4;margin:10mm}
    body{padding:0;background:white}
    .receipt{max-width:none;min-height:0;margin:0;padding:24px 30px;border:1px solid #d5c18a;box-shadow:none}
    .print-actions{display:none!important}
    .receipt:before{print-color-adjust:exact;-webkit-print-color-adjust:exact}
    .amount,.tag{print-color-adjust:exact;-webkit-print-color-adjust:exact}
  }
  @media(max-width:600px){
    body{padding:8px}
    .receipt{padding:25px 18px;min-height:0}
    .top{flex-direction:column}
    .grid{grid-template-columns:1fr}
    .signature{gap:15px}
    .brand{font-size:23px}
    .amount strong{font-size:26px}
  }
</style>
</head>
<body>
  <div class="receipt">
    <div class="content">
      <div class="top">
        <div>
          <div class="brand">NI <span>TRANSPORTES</span></div>
          <div class="slogan">VIAGENS • EVENTOS • PARTICULAR</div>
        </div>
        <div class="tag">RECIBO DE VIAGEM</div>
      </div>

      <h1>RECIBO</h1>
      <div class="subtitle">Comprovante de prestação de serviço de transporte particular</div>

      <div class="number">
        <span>Número: <strong>${esc(numero)}</strong></span>
        <span style="font-size:11px">Emissão: ${esc(emitido)}</span>
      </div>

      <div class="section">
        <div class="section-title">DADOS DO PASSAGEIRO</div>
        <div class="grid">
          <div class="field"><small>Passageiro</small><strong>${esc(receipt.passenger_name)}</strong></div>
          <div class="field"><small>WhatsApp</small><strong>${esc(receipt.passenger_phone || 'Não informado')}</strong></div>
          <div class="field"><small>Protocolo da reserva</small><strong>${esc(receipt.protocol || 'Não informado')}</strong></div>
          <div class="field"><small>Tipo de serviço</small><strong>${esc(receipt.service_type || 'Transporte particular')}</strong></div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">DADOS DA VIAGEM</div>
        <div class="route">
          <div class="route-line">ORIGEM: ${esc(receipt.origin)}</div>
          <div class="route-arrow">↓</div>
          <div class="route-line">DESTINO: ${esc(receipt.destination)}</div>
        </div>
        <div class="grid" style="margin-top:17px">
          <div class="field"><small>Data da viagem</small><strong>${esc(formatDate(receipt.travel_date))}</strong></div>
          <div class="field"><small>Horário</small><strong>${esc(formatTime(receipt.travel_time))}</strong></div>
          <div class="field"><small>Distância registrada</small><strong>${esc(distancia)}</strong></div>
          <div class="field"><small>Forma de pagamento</small><strong><span class="payment">${esc(receipt.payment_method)}</span></strong></div>
        </div>
      </div>

      <div class="amount">
        <small>VALOR TOTAL RECEBIDO</small>
        <strong>${esc(money(Number(receipt.fare_amount)))}</strong>
      </div>

      <div class="section">
        <div class="section-title">DADOS DO MOTORISTA E VEÍCULO</div>
        <div class="grid">
          <div class="field"><small>Motorista responsável</small><strong>${esc(receipt.driver_name)}</strong></div>
          <div class="field"><small>Veículo</small><strong>${esc(receipt.vehicle)}</strong></div>
          <div class="field"><small>Cor</small><strong>${esc(receipt.vehicle_color)}</strong></div>
          <div class="field"><small>Empresa</small><strong>NI Transportes</strong></div>
        </div>
      </div>

      <p style="font-size:12px;line-height:1.7;margin-top:25px">
        Recebemos o valor acima referente ao serviço de transporte particular descrito neste documento.
      </p>

      <div class="signature">
        <div class="sign-line">${esc(receipt.driver_name)}<br>Motorista responsável</div>
        <div class="sign-line">${esc(receipt.passenger_name)}<br>Passageiro</div>
      </div>

      <div class="footer">
        <strong>NI TRANSPORTES</strong><br>
        VIAGENS • EVENTOS • PARTICULAR<br>
        Campinas e região • Mediante agendamento<br>
        WhatsApp: (19) 99597-1739
      </div>
    </div>
  </div>

  <div class="print-actions">
    <button class="print-button" onclick="window.print()">IMPRIMIR / SALVAR PDF</button>
    <button class="close-button" onclick="window.close()">FECHAR</button>
  </div>
</body>
</html>`;
}

function openReceiptWindow(receipt:Receipt):Window | null {
  const win = window.open('about:blank','_blank');
  if(!win) return null;

  win.document.open();
  win.document.write(receiptHtml(receipt));
  win.document.close();
  return win;
}

function showReceiptModal(box:HTMLElement,booking:any){
  box.querySelector('#receipt-modal')?.remove();

  const modal = document.createElement('div');
  modal.id = 'receipt-modal';
  modal.innerHTML = `
    <div class="ni-receipt-overlay">
      <div class="ni-receipt-dialog">
        <h3>Emitir recibo</h3>
        <p>Viagem de <strong>${esc(booking.passenger_name)}</strong></p>
        <p>${esc(booking.origin)} → ${esc(booking.destination)}</p>
        <p>Valor: <strong>${money(Number(booking.fare_amount || 0))}</strong></p>
        <label for="receipt-payment">Forma de pagamento</label>
        <select id="receipt-payment">
          <option value="PIX">PIX</option>
          <option value="Dinheiro">Dinheiro</option>
          <option value="Cartão">Cartão</option>
          <option value="Transferência">Transferência</option>
        </select>
        <div class="ni-receipt-buttons">
          <button type="button" id="receipt-cancel" class="btn outline">Cancelar</button>
          <button type="button" id="receipt-create" class="btn">Emitir recibo</button>
        </div>
      </div>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    .ni-receipt-overlay{position:fixed;inset:0;background:#000b;z-index:99999;display:grid;place-items:center;padding:18px}
    .ni-receipt-dialog{width:min(440px,100%);background:#171717;color:#eee;border:1px solid #c4a45c;border-radius:14px;padding:25px;box-shadow:0 20px 70px #0009}
    .ni-receipt-dialog h3{color:#e5c77e;margin:0 0 16px;font-size:22px}
    .ni-receipt-dialog p{font-size:13px;line-height:1.5;color:#ccc}
    .ni-receipt-dialog label{display:block;margin:20px 0 7px;color:#e5c77e;font-size:13px}
    .ni-receipt-dialog select{width:100%;padding:12px;border-radius:7px;background:#292929;color:white;border:1px solid #66552f}
    .ni-receipt-buttons{display:flex;justify-content:flex-end;gap:10px;margin-top:22px;flex-wrap:wrap}
  `;
  modal.appendChild(style);
  box.appendChild(modal);

  modal.querySelector('#receipt-cancel')!.addEventListener('click',()=>modal.remove());

  modal.querySelector('#receipt-create')!.addEventListener('click',async()=>{
    const btn = modal.querySelector<HTMLButtonElement>('#receipt-create')!;
    const payment = modal.querySelector<HTMLSelectElement>('#receipt-payment')!.value;
    const feedback = box.querySelector<HTMLElement>('#admin-feedback')!;

    // A janela é aberta durante o clique para evitar bloqueio de pop-up.
    const win = window.open('about:blank','_blank');
    if(!win){
      feedback.textContent = 'Permita pop-ups no navegador para abrir o recibo.';
      feedback.className = 'feedback error';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Emitindo...';

    const {data,error} = await supabase!.rpc('create_booking_receipt',{
      p_booking_id:booking.id,
      p_payment_method:payment
    });

    if(error || !data){
      win.close();
      btn.disabled = false;
      btn.textContent = 'Emitir recibo';
      feedback.textContent = error?.message || 'Não foi possível emitir o recibo.';
      feedback.className = 'feedback error';
      return;
    }

    const receipt = (Array.isArray(data) ? data[0] : data) as Receipt;
    win.document.open();
    win.document.write(receiptHtml(receipt));
    win.document.close();

    modal.remove();
    feedback.textContent = `Recibo ${receiptNumber(receipt)} emitido. Você pode imprimir ou salvar em PDF.`;
    feedback.className = 'feedback success';
    await renderAdmin();
  });
}

function shell(){
  const isAdminRoute = window.location.pathname.replace(/\/$/, '') === '/admin';

  if(isAdminRoute){
    app.innerHTML = `
      <div class="ni-admin-app" style="min-height:100vh;background:#0b0b0c;color:#f7f5ef">
        <header style="position:sticky;top:0;z-index:20;background:#0b0b0cf2;border-bottom:1px solid #34312a">
          <div class="wrap" style="min-height:72px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0">
            <a href="/" class="brand" style="font-weight:900;letter-spacing:2px;color:#d5b36a;font-size:18px;text-decoration:none">
              NI TRANSPORTES<small style="display:block;color:#eee;font-size:9px;letter-spacing:3px;font-weight:500">CENTRAL ADMINISTRATIVA</small>
            </a>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <a class="btn outline" href="/" style="font-size:12px">Ver site</a>
              <button class="btn outline" id="admin-logout" type="button" style="font-size:12px">Sair</button>
            </div>
          </div>
        </header>
        <main>
          <section class="admin" id="admin" style="display:block;padding:28px 0 60px">
            <div class="wrap">
              <div class="section-title" style="margin-bottom:20px">
                <div class="eyebrow">NI Transportes • Operação</div>
                <h2 style="color:#f2d58a;margin:8px 0">Central de operações</h2>
                <p>Solicitações, cotações, viagens, rastreamento e financeiro.</p>
              </div>
              <div id="admin-content" class="adminbox">
                <form id="login-form" class="login">
                  <label>E-mail<input name="email" type="email" required autocomplete="username"></label>
                  <label>Senha<input name="password" type="password" required autocomplete="current-password"></label>
                  <button class="btn" type="submit">Entrar</button>
                </form>
                <div id="admin-feedback" class="feedback"></div>
              </div>
            </div>
          </section>
        </main>
        <footer style="border-top:1px solid #292929;color:#999;padding:20px;text-align:center;font-size:11px">NI TRANSPORTES • PAINEL ADMINISTRATIVO</footer>
      </div>`;

    app.querySelector('#login-form')!.addEventListener('submit',loginAdmin);
    app.querySelector('#admin-logout')!.addEventListener('click',async()=>{
      if(!supabase) return;
      await supabase.auth.signOut();
      await renderAdmin();
    });
    if(supabase) void renderAdmin();
    return;
  }

  app.innerHTML = `
<header>
  <div class="wrap nav">
    <a class="brand" href="#inicio">NI TRANSPORTES
      <small>VIAGENS • EVENTOS • PARTICULAR</small>
    </a>
    <nav>
      <a href="#servicos">Serviços</a>
      <a href="#agendar">Agendar</a>
      <a href="#consulta">Minha reserva</a>
    </nav>
    <a class="btn outline" href="/admin">Área administrativa</a>
  </div>
</header>

<main>
<section class="hero" id="inicio">
  <div class="wrap hero-grid">
    <div>
      <div class="eyebrow">Transporte particular com hora marcada</div>
      <h1>Sua viagem.<br><span>Do seu jeito.</span></h1>
      <p>Atendimento personalizado para viagens, eventos, aeroportos e deslocamentos particulares em Campinas e região.</p>
      <div class="actions">
        <a class="btn" href="#agendar">Solicitar agendamento</a>
        <a class="btn outline" href="#consulta">Consultar reserva</a>
      </div>
    </div>

    <div class="car-art" aria-label="Destaque visual da Ni Transportes">
      <div class="glow"></div>
      <div class="car-label">NI <b>TRANSPORTES</b></div>
      <svg viewBox="0 0 620 300" role="img">
        <defs>
          <linearGradient id="body" x1="0" x2="1" y1="0" y2="1">
            <stop stop-color="#555"/>
            <stop offset=".35" stop-color="#111"/>
            <stop offset=".7" stop-color="#292929"/>
            <stop offset="1" stop-color="#050505"/>
          </linearGradient>
          <linearGradient id="glass" x1="0" x2="1">
            <stop stop-color="#71808a"/>
            <stop offset="1" stop-color="#121a20"/>
          </linearGradient>
        </defs>
        <ellipse cx="315" cy="250" rx="250" ry="20" fill="#000" opacity=".7"/>
        <path d="M83 205l22-47q12-23 43-29l94-17 60-66q14-15 38-15h89q28 0 46 22l57 69 40 17q19 8 22 28l5 38q1 18-19 22l-31 4H115q-34 0-32-26z" fill="url(#body)" stroke="#777" stroke-width="2"/>
        <path d="M260 111l54-58q8-8 24-8h86q18 0 30 15l45 55z" fill="url(#glass)" stroke="#777" stroke-width="2"/>
        <path d="M319 52l-5 59m110-59l22 59" stroke="#aab2b5" opacity=".45" stroke-width="2"/>
        <path d="M105 165l111-18m296 9l42 17" stroke="#aaa" opacity=".45" stroke-width="3"/>
        <path d="M87 202l42-2 7 19H91z" fill="#e8d6a2"/>
        <path d="M546 194l39 4-2 18-37-3z" fill="#b63c2d"/>
        <path d="M228 208h204" stroke="#999" opacity=".5"/>
        <circle cx="190" cy="222" r="39" fill="#090909" stroke="#777" stroke-width="5"/>
        <circle cx="190" cy="222" r="20" fill="#777"/>
        <circle cx="190" cy="222" r="8" fill="#222"/>
        <circle cx="475" cy="222" r="39" fill="#090909" stroke="#777" stroke-width="5"/>
        <circle cx="475" cy="222" r="20" fill="#777"/>
        <circle cx="475" cy="222" r="8" fill="#222"/>
        <path d="M112 188q22-15 51-14m302 2q34-3 56 14" stroke="#ddd" opacity=".5" fill="none" stroke-width="2"/>
      </svg>
      <small>VIAGENS • EVENTOS • PARTICULAR</small>
    </div>
  </div>
</section>

<div class="trust">
  <div class="wrap trustrow">
    <div><b>AGENDAMENTO FÁCIL</b><span>Solicite pelo site</span></div>
    <div><b>CONFIRMAÇÃO PESSOAL</b><span>Aprovação pelo motorista</span></div>
    <div><b>ATENDIMENTO DIRETO</b><span>Fale pelo WhatsApp</span></div>
  </div>
</div>

<section id="servicos">
  <div class="wrap">
    <div class="section-title">
      <div class="eyebrow">Ni Transportes</div>
      <h2>Seu caminho, com tranquilidade.</h2>
      <p>Atendimento particular planejado para cada ocasião.</p>
    </div>
    <div class="cards">
      <article class="card">
        <div class="ico">✈️</div>
        <h3>Aeroportos</h3>
        <p>Traslados com horário combinado para sua viagem começar sem correria.</p>
      </article>
      <article class="card">
        <div class="ico">🚘</div>
        <h3>Viagens particulares</h3>
        <p>Deslocamentos urbanos e intermunicipais com agendamento antecipado.</p>
      </article>
      <article class="card">
        <div class="ico">🎟️</div>
        <h3>Eventos e compromissos</h3>
        <p>Transporte para eventos, reuniões, consultas e ocasiões especiais.</p>
      </article>
    </div>
  </div>
</section>

<section class="booking" id="agendar">
  <div class="wrap booking-grid">
    <div>
      <div class="eyebrow">Faça sua solicitação</div>
      <h2>Vamos programar sua próxima viagem?</h2>
      <p>Preencha os dados. Sua solicitação ficará em cotação até a confirmação do motorista.</p>
      <div class="notice">Enviar o formulário não confirma automaticamente a corrida. Aguarde o retorno da Ni Transportes.</div>
    </div>

    <form class="formbox" id="booking-form">
      <div class="formgrid">
        <label>Nome completo *<input name="passenger_name" required minlength="2" maxlength="120" autocomplete="name"></label>
        <label>WhatsApp *<input name="phone" required inputmode="tel" maxlength="25" autocomplete="tel" placeholder="(19) 99999-9999"></label>

        <label class="full">Tipo de serviço *
          <select name="service_type" required>
            <option value="">Selecione</option>
            <option>Aeroporto</option>
            <option>Viagem particular</option>
            <option>Evento</option>
            <option>Viagem intermunicipal</option>
            <option>Outro</option>
          </select>
        </label>

        <label class="full">Local de saída *
          <input name="origin" required minlength="3" maxlength="240" placeholder="Endereço, bairro e cidade">
        </label>

        <label class="full">Destino *
          <input name="destination" required minlength="3" maxlength="240" placeholder="Endereço, bairro e cidade">
        </label>

        <label>Data *<input name="travel_date" type="date" required></label>
        <label>Horário *<input name="travel_time" type="time" required></label>

        <label>Passageiros
          <select name="passengers">
            <option>1</option><option>2</option><option>3</option><option>4</option>
          </select>
        </label>

        <label>Bagagens
          <select name="bags">
            <option>Não informado</option>
            <option>Nenhuma</option>
            <option>1</option>
            <option>2</option>
            <option>3 ou mais</option>
          </select>
        </label>

        <label class="full">Observações
          <textarea name="notes" maxlength="1500" placeholder="Ponto de referência, voo, necessidade especial ou outras informações"></textarea>
        </label>

        <div class="full">
          <button class="btn full-btn" type="submit">Enviar solicitação</button>
          <p class="hint">Seus dados serão usados somente para tratar esta solicitação.</p>
        </div>
      </div>
      <div id="booking-feedback" class="feedback" role="status"></div>
    </form>
  </div>
</section>

<section id="consulta">
  <div class="wrap">
    <div class="section-title">
      <div class="eyebrow">Área do passageiro</div>
      <h2>Consulte sua reserva</h2>
      <p>Informe o protocolo e o mesmo WhatsApp utilizado na solicitação.</p>
    </div>

    <form id="lookup-form" class="lookup">
      <input name="protocol" required placeholder="Protocolo NI-XXXXXXXX" aria-label="Protocolo">
      <input name="phone" required placeholder="WhatsApp cadastrado" inputmode="tel" aria-label="WhatsApp cadastrado">
      <button class="btn" type="submit">Consultar</button>
      <div id="lookup-result" class="feedback full" role="status"></div>
    </form>
  </div>
</section>

<section class="admin hidden" id="admin">
  <div class="wrap">
    <div class="section-title">
      <div class="eyebrow">Gestão</div>
      <h2>Painel administrativo</h2>
      <p>Entre com o usuário autorizado para visualizar e atualizar solicitações.</p>
    </div>

    <div id="admin-content" class="adminbox">
      <form id="login-form" class="login">
        <label>E-mail<input name="email" type="email" required autocomplete="username"></label>
        <label>Senha<input name="password" type="password" required autocomplete="current-password"></label>
        <button class="btn" type="submit">Entrar</button>
      </form>
      <div id="admin-feedback" class="feedback"></div>
    </div>
  </div>
</section>
</main>

<footer>
  <div class="wrap foot">
    <div><b>NI TRANSPORTES</b><br>Viagens • Eventos • Transporte particular</div>
    <div>WhatsApp: (19) 99597-1739<br>Campinas e região • Mediante agendamento</div>
    <div>© ${new Date().getFullYear()} Ni Transportes</div>
  </div>
</footer>

<a class="wa" href="https://wa.me/${whatsapp}?text=${encodeURIComponent('Olá, vim pelo site da Ni Transportes.')}" target="_blank" rel="noopener">WhatsApp ↗</a>
`;

  const date = app.querySelector<HTMLInputElement>('[name="travel_date"]')!;
  date.min = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);

  app.querySelector('#booking-form')!.addEventListener('submit',submitBooking);
  app.querySelector('#lookup-form')!.addEventListener('submit',lookupBooking);
  app.querySelector('#login-form')!.addEventListener('submit',loginAdmin);
}

async function submitBooking(e:Event){
  e.preventDefault();

  const form = e.currentTarget as HTMLFormElement;
  const feedback = app.querySelector<HTMLElement>('#booking-feedback')!;
  const data = Object.fromEntries(new FormData(form).entries());

  if(!supabase){
    feedback.textContent = 'Sistema ainda não configurado. Entre em contato pelo WhatsApp para solicitar sua viagem.';
    feedback.className = 'feedback error';
    return;
  }

  const {data:protocol,error} = await supabase.rpc('create_booking',{
    p_passenger_name:String(data.passenger_name),
    p_phone:String(data.phone),
    p_service_type:String(data.service_type),
    p_origin:String(data.origin),
    p_destination:String(data.destination),
    p_travel_date:String(data.travel_date),
    p_travel_time:String(data.travel_time),
    p_passengers:Number(data.passengers),
    p_bags:String(data.bags),
    p_notes:String(data.notes||'')
  });

  if(error){
    feedback.textContent = 'Não foi possível registrar agora. Tente novamente ou fale pelo WhatsApp.';
    feedback.className = 'feedback error';
    return;
  }

  feedback.innerHTML = `Solicitação registrada! Seu protocolo é <strong>${esc(protocol)}</strong>. Guarde esse número e consulte o andamento usando também seu WhatsApp.`;
  feedback.className = 'feedback success';

  const mensagem = `Olá! Acabei de solicitar uma viagem pelo site da NI Transportes.

Protocolo: ${protocol}
Nome: ${data.passenger_name}
Origem: ${data.origin}
Destino: ${data.destination}
Data: ${data.travel_date}
Horário: ${data.travel_time}

Gostaria de confirmar o recebimento da minha solicitação.`;

  const linkWhatsApp = `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensagem)}`;

  form.reset();
  window.open(linkWhatsApp, '_blank');
}

async function lookupBooking(e:Event){
  e.preventDefault();

  const form = e.currentTarget as HTMLFormElement;
  const d = Object.fromEntries(new FormData(form).entries());
  const out = app.querySelector<HTMLElement>('#lookup-result')!;

  if(!supabase){
    out.textContent = 'Consulta online ainda não configurada. Fale pelo WhatsApp.';
    out.className = 'feedback error full';
    return;
  }

  const {data,error} = await supabase.rpc('lookup_booking',{
    p_protocol:String(d.protocol),
    p_phone:String(d.phone)
  });

  if(error||!data?.length){
    out.textContent = 'Não encontramos uma solicitação com essa combinação de protocolo e WhatsApp.';
    out.className = 'feedback error full';
    return;
  }

  const b = data[0];
  const status = statusGroup(b.status);
  const statusClass = status === 'approved' ? 'approved' : status === 'cancelled' ? 'cancelled' : 'pending';

  out.innerHTML = `<div class="status-card">
    <small>${esc(b.protocol)}</small>
    <h3><span class="ni-status ${statusClass}">${esc(statusNames[b.status]||statusNames[status]||status)}</span></h3>
    <p>${esc(b.service_type)} • ${new Date(`${b.travel_date}T${b.travel_time}`).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</p>
    <span>O status será atualizado pela equipe da Ni Transportes.</span>
  </div>`;

  out.className = 'feedback success full';
}

async function loginAdmin(e:Event){
  e.preventDefault();

  const form = e.currentTarget as HTMLFormElement;
  const d = Object.fromEntries(new FormData(form).entries());
  const out = app.querySelector<HTMLElement>('#admin-feedback')!;

  if(!supabase){
    out.textContent = 'Configure as variáveis do Supabase para ativar o painel.';
    out.className = 'feedback error';
    return;
  }

  const {error} = await supabase.auth.signInWithPassword({
    email:String(d.email),
    password:String(d.password)
  });

  if(error){
    out.textContent = 'Não foi possível entrar. Verifique suas credenciais.';
    out.className = 'feedback error';
    return;
  }

  await renderAdmin();
}

async function renderAdmin(){
  const box = app.querySelector<HTMLElement>('#admin-content')!;
  if(!supabase) return;

  const {data:{user}} = await supabase.auth.getUser();

  if(!user){
    box.innerHTML = `<form id="login-form" class="login">
      <label>E-mail<input name="email" type="email" required></label>
      <label>Senha<input name="password" type="password" required></label>
      <button class="btn">Entrar</button>
    </form>
    <div id="admin-feedback" class="feedback"></div>`;

    box.querySelector('form')!.addEventListener('submit',loginAdmin);
    return;
  }

  const {data:profile} = await supabase.from('profiles')
    .select('role,full_name').eq('id',user.id).single();

  if(profile?.role !== 'admin'){
    await supabase.auth.signOut();
    box.innerHTML = '<p class="feedback error">Este usuário não possui permissão administrativa.</p>';
    return;
  }

  const {data:rows,error} = await supabase.from('bookings')
    .select('*').order('created_at',{ascending:false});

  if(error){
    box.innerHTML = '<p class="feedback error">Erro ao carregar solicitações.</p>';
    return;
  }

  const reservas = rows || [];

  // Busca o histórico de recibos para identificar os já emitidos.
  const {data:receiptRows} = await supabase.from('booking_receipts')
    .select('id,booking_id,receipt_number,issued_at')
    .order('issued_at',{ascending:false});

  const recibosMap = new Map<string,any>(
    (receiptRows || []).map((r:any)=>[r.booking_id,r])
  );

  const agora = new Date();
  const inicioMes = new Date(agora.getFullYear(),agora.getMonth(),1);
  const inicioDozeMeses = new Date(agora.getFullYear(),agora.getMonth()-11,1);

  const reservasMes = reservas.filter((b:any)=>{
    const criada = new Date(b.created_at);
    return criada >= inicioMes && criada <= agora;
  });

  const reservasUltimos12 = reservas.filter((b:any)=>{
    const criada = new Date(b.created_at);
    return criada >= inicioDozeMeses && criada <= agora;
  });

  const aprovadasMes = reservasMes.filter((b:any)=>statusGroup(b.status)==='approved');
  const canceladasMes = reservasMes.filter((b:any)=>statusGroup(b.status)==='cancelled');
  const respostasValidasMes = reservasMes.filter((b:any)=>
    b.quote_response === 'accepted' || b.quote_response === 'rejected'
  );
  const aceitasMes = respostasValidasMes.filter((b:any)=>b.quote_response==='accepted');

  const faturamentoMes = aprovadasMes.reduce((total:number,b:any)=>
    total + Number(b.fare_amount || 0),0
  );

  const taxaAprovacao = respostasValidasMes.length
    ? Math.round((aceitasMes.length / respostasValidasMes.length)*100)
    : 0;

  const taxaCancelamento = reservasMes.length
    ? Math.round((canceladasMes.length / reservasMes.length)*100)
    : 0;

  const clientesAtivos = new Set(
    reservasUltimos12.map((b:any)=>String(b.phone||'').replace(/\D/g,'')).filter(Boolean)
  ).size;

  const viagensAndamento = reservas.filter((b:any)=>b.status==='in_progress').length;

  const contar = (status:string) =>
    reservas.filter((b:any)=>statusGroup(b.status) === status).length;

  const proximas = reservas.filter((b:any)=>{
    const dataViagem = new Date(`${b.travel_date}T${b.travel_time}`);
    return statusGroup(b.status) === 'approved' && dataViagem >= agora;
  }).length;

  const meses = Array.from({length:12},(_,i)=>{
    const data = new Date(agora.getFullYear(),agora.getMonth()-11+i,1);
    return {
      key:monthKey(data),
      label:data.toLocaleDateString('pt-BR',{month:'short'}).replace('.',''),
      reservas:0,
      receita:0
    };
  });

  const mapaMeses = new Map(meses.map(m=>[m.key,m]));

  reservas.forEach((b:any)=>{
    const criada = new Date(b.created_at);
    const mes = mapaMeses.get(monthKey(criada));
    if(!mes) return;

    mes.reservas += 1;

    if(statusGroup(b.status)==='approved'){
      mes.receita += Number(b.fare_amount || 0);
    }
  });

  const maxReservas = Math.max(1,...meses.map(m=>m.reservas));
  const maxReceita = Math.max(1,...meses.map(m=>m.receita));

  const servicosMap = new Map<string,number>();
  reservasUltimos12.forEach((b:any)=>{
    const nome = String(b.service_type || 'Não informado');
    servicosMap.set(nome,(servicosMap.get(nome)||0)+1);
  });

  const servicos = [...servicosMap.entries()]
    .sort((a,b)=>b[1]-a[1])
    .slice(0,5);

  const maxServicos = Math.max(1,...servicos.map(s=>s[1]));

  const graficoReservas = meses.map(m=>`
    <div class="ni-chart-row">
      <span class="ni-chart-label">${esc(m.label)}</span>
      <div class="ni-chart-track">
        <div class="ni-chart-bar" style="width:${(m.reservas/maxReservas)*100}%"></div>
      </div>
      <strong>${m.reservas}</strong>
    </div>
  `).join('');

  const graficoReceita = meses.map(m=>`
    <div class="ni-chart-row">
      <span class="ni-chart-label">${esc(m.label)}</span>
      <div class="ni-chart-track">
        <div class="ni-chart-bar revenue" style="width:${(m.receita/maxReceita)*100}%"></div>
      </div>
      <strong>${money(m.receita)}</strong>
    </div>
  `).join('');

  const graficoServicos = servicos.map(([nome,total])=>`
    <div class="ni-chart-row service-row">
      <span class="ni-service-label">${esc(nome)}</span>
      <div class="ni-chart-track">
        <div class="ni-chart-bar service" style="width:${(total/maxServicos)*100}%"></div>
      </div>
      <strong>${total}</strong>
    </div>
  `).join('') || '<p class="ni-empty">Ainda não há dados suficientes.</p>';

  const dashboardStyles = `
    <style>
      .ni-dashboard{color:#f4f0e6}
      .ni-dashboard *{box-sizing:border-box}
      .ni-admin-heading{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:24px 0 14px}
      .ni-admin-heading h3{margin:0;color:#f2d58a;font-size:20px}
      .ni-admin-subtitle{color:#aaa;font-size:12px;margin-top:5px}
      .ni-admin-actions{display:flex;gap:8px;flex-wrap:wrap}
      .ni-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:18px 0 24px}
      .ni-metric{position:relative;overflow:hidden;background:linear-gradient(145deg,#202020,#111);border:1px solid #393328;border-radius:14px;padding:18px;min-height:132px;box-shadow:0 8px 22px #0003}
      .ni-metric:after{content:"";position:absolute;width:90px;height:90px;border-radius:50%;right:-35px;top:-35px;background:#d7b66b12}
      .ni-metric-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .ni-metric-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:11px;background:#d7b66b18;font-size:20px}
      .ni-metric-label{font-size:12px;color:#b9b3a5;letter-spacing:.3px}
      .ni-metric-value{font-size:26px;font-weight:750;color:#f3d58b;margin-top:14px;line-height:1.2}
      .ni-metric-note{font-size:11px;color:#96918a;margin-top:6px}
      .ni-metric.green .ni-metric-value{color:#77d69a}
      .ni-metric.red .ni-metric-value{color:#ff8585}
      .ni-metric.blue .ni-metric-value{color:#83baff}
      .ni-metric.purple .ni-metric-value{color:#c5a5ff}
      .ni-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0 28px}
      .ni-chart-card{background:#171717;border:1px solid #393328;border-radius:14px;padding:18px;min-width:0}
      .ni-chart-card.wide{grid-column:1/-1}
      .ni-chart-card h4{margin:0 0 5px;color:#f0d48a;font-size:15px}
      .ni-chart-description{color:#96918a;font-size:11px;margin-bottom:18px}
      .ni-chart-row{display:grid;grid-template-columns:34px minmax(30px,1fr) auto;align-items:center;gap:9px;margin:11px 0;font-size:11px}
      .ni-chart-label{color:#aaa;text-transform:capitalize}
      .ni-chart-track{height:10px;border-radius:20px;background:#303030;overflow:hidden}
      .ni-chart-bar{height:100%;min-width:0;border-radius:20px;background:linear-gradient(90deg,#987334,#e7c979)}
      .ni-chart-bar.revenue{background:linear-gradient(90deg,#277b56,#70d39c)}
      .ni-chart-bar.service{background:linear-gradient(90deg,#67518e,#b99be9)}
      .ni-chart-row strong{font-size:11px;color:#eee;text-align:right;white-space:nowrap}
      .ni-service-label{color:#c7c0b2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .ni-status{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:30px;font-size:11px;font-weight:700;white-space:nowrap}
      .ni-status:before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}
      .ni-status.pending{background:#8a6b251f;color:#f0c65e;border:1px solid #8a6b2566}
      .ni-status.approved{background:#247a4522;color:#79d99b;border:1px solid #247a4566}
      .ni-status.cancelled{background:#a52d2d22;color:#ff8585;border:1px solid #a52d2d66}
      .ni-table-status{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
      .ni-empty{color:#999;font-size:13px}
      .ni-period-note{color:#888;font-size:11px;margin-top:8px}
      .ni-dashboard .table-wrap{overflow-x:auto}
      .ni-dashboard table{min-width:1100px}
      .ni-dashboard th{white-space:nowrap}
      .ni-receipt-button{background:#b18b42;color:#111;border:0;padding:8px 11px;border-radius:6px;font-weight:bold;cursor:pointer;margin-bottom:7px;white-space:nowrap}
      .ni-receipt-button:hover{background:#e0c477}
      .ni-dashboard tr[data-row-raw-status="completed"]{background:#d7b66b08}
      @media(max-width:700px){
        .ni-charts{grid-template-columns:1fr}
        .ni-chart-card.wide{grid-column:auto}
        .ni-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        .ni-metric{padding:13px;min-height:120px}
        .ni-metric-value{font-size:21px}
        .ni-metric-label{font-size:11px}
      }
      @media(max-width:390px){
        .ni-metrics{grid-template-columns:1fr 1fr}
        .ni-metric-value{font-size:18px}
      }
    </style>
  `;

  box.innerHTML = `
    ${dashboardStyles}
    <div class="ni-dashboard">
      <div class="admin-top">
        <span>Olá, ${esc(profile.full_name||user.email)}</span>
        <div class="ni-admin-actions">
          <button class="btn outline" id="refresh-admin">Atualizar painel</button>
          <button class="btn outline" id="logout">Sair</button>
        </div>
      </div>

      <div class="ni-admin-heading">
        <div>
          <h3>Visão geral do negócio</h3>
          <div class="ni-admin-subtitle">Indicadores atualizados com os registros do sistema</div>
        </div>
        <span class="ni-period-note">Referência: ${agora.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</span>
      </div>

      <div class="ni-metrics">
        <div class="ni-metric">
          <div class="ni-metric-top"><span class="ni-metric-label">Reservas do mês</span><span class="ni-metric-icon">📅</span></div>
          <div class="ni-metric-value">${reservasMes.length}</div>
          <div class="ni-metric-note">Solicitações recebidas neste mês</div>
        </div>
        <div class="ni-metric green">
          <div class="ni-metric-top"><span class="ni-metric-label">Faturamento estimado</span><span class="ni-metric-icon">💰</span></div>
          <div class="ni-metric-value">${money(faturamentoMes)}</div>
          <div class="ni-metric-note">Cotações aprovadas criadas neste mês</div>
        </div>
        <div class="ni-metric green">
          <div class="ni-metric-top"><span class="ni-metric-label">Taxa de aprovação</span><span class="ni-metric-icon">✅</span></div>
          <div class="ni-metric-value">${taxaAprovacao}%</div>
          <div class="ni-metric-note">${aceitasMes.length} aceitas de ${respostasValidasMes.length} respostas</div>
        </div>
        <div class="ni-metric red">
          <div class="ni-metric-top"><span class="ni-metric-label">Cancelamentos</span><span class="ni-metric-icon">❌</span></div>
          <div class="ni-metric-value">${taxaCancelamento}%</div>
          <div class="ni-metric-note">${canceladasMes.length} canceladas neste mês</div>
        </div>
        <div class="ni-metric blue">
          <div class="ni-metric-top"><span class="ni-metric-label">Viagens em andamento</span><span class="ni-metric-icon">🚗</span></div>
          <div class="ni-metric-value">${viagensAndamento}</div>
          <div class="ni-metric-note">${proximas} próximas viagens aprovadas</div>
        </div>
        <div class="ni-metric purple">
          <div class="ni-metric-top"><span class="ni-metric-label">Clientes ativos</span><span class="ni-metric-icon">👥</span></div>
          <div class="ni-metric-value">${clientesAtivos}</div>
          <div class="ni-metric-note">Clientes únicos nos últimos 12 meses</div>
        </div>
      </div>

      <div class="ni-admin-heading">
        <div><h3>Desempenho</h3><div class="ni-admin-subtitle">Acompanhamento dos últimos 12 meses</div></div>
      </div>

      <div class="ni-charts">
        <div class="ni-chart-card">
          <h4>📅 Reservas por mês</h4>
          <div class="ni-chart-description">Quantidade de solicitações recebidas</div>
          ${graficoReservas}
        </div>
        <div class="ni-chart-card">
          <h4>💰 Receita por mês</h4>
          <div class="ni-chart-description">Valores das viagens aprovadas por mês de solicitação</div>
          ${graficoReceita}
        </div>
        <div class="ni-chart-card wide">
          <h4>🚘 Serviços mais solicitados</h4>
          <div class="ni-chart-description">Distribuição dos serviços recebidos nos últimos 12 meses</div>
          ${graficoServicos}
        </div>
      </div>

      <div class="ni-admin-heading">
        <div><h3>Resumo operacional</h3><div class="ni-admin-subtitle">Situação atual de todas as solicitações</div></div>
      </div>

      <div class="ni-metrics">
        <div class="ni-metric">
          <div class="ni-metric-top"><span class="ni-metric-label">Em cotação</span><span class="ni-metric-icon">🟡</span></div>
          <div class="ni-metric-value">${contar('pending')}</div>
          <div class="ni-metric-note">Aguardando decisão do passageiro</div>
        </div>
        <div class="ni-metric green">
          <div class="ni-metric-top"><span class="ni-metric-label">Aprovadas</span><span class="ni-metric-icon">🟢</span></div>
          <div class="ni-metric-value">${contar('approved')}</div>
          <div class="ni-metric-note">Viagens confirmadas, incluindo concluídas</div>
        </div>
        <div class="ni-metric red">
          <div class="ni-metric-top"><span class="ni-metric-label">Canceladas</span><span class="ni-metric-icon">🔴</span></div>
          <div class="ni-metric-value">${contar('cancelled')}</div>
          <div class="ni-metric-note">Solicitações canceladas</div>
        </div>
        <div class="ni-metric blue">
          <div class="ni-metric-top"><span class="ni-metric-label">Próximas viagens</span><span class="ni-metric-icon">🚗</span></div>
          <div class="ni-metric-value">${proximas}</div>
          <div class="ni-metric-note">Viagens aprovadas com data futura</div>
        </div>
      </div>

      <div class="ni-admin-heading">
        <div><h3>Solicitações de viagens</h3><div class="ni-admin-subtitle">Gerencie cotações, valores, confirmações, recibos e exclusões</div></div>
      </div>

      <label style="display:block;margin:12px 0;">
        Filtrar reservas:
        <select id="booking-filter">
          <option value="all">Todas as reservas</option>
          <option value="pending">Em cotação</option>
          <option value="approved">Aprovadas</option>
          <option value="completed">Concluídas</option>
          <option value="cancelled">Canceladas</option>
          <option value="upcoming">Próximas viagens</option>
        </select>
      </label>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Protocolo / Passageiro</th>
              <th>Trajeto</th>
              <th>Data</th>
              <th>Distância (km)</th>
              <th>Valor (R$)</th>
              <th>Status</th>
              <th>Resposta da cotação</th>
              <th>Atualizar</th>
              <th>Ações / Recibo</th>
            </tr>
          </thead>
          <tbody>
            ${reservas.map((b:any)=>{
              const resposta = b.quote_response === 'accepted'
                ? 'Cliente aceitou'
                : b.quote_response === 'rejected'
                  ? 'Cliente recusou'
                  : 'Aguardando resposta';

              const dataResposta = b.quote_responded_at
                ? new Date(b.quote_responded_at).toLocaleString('pt-BR')
                : '';

              const grupoStatus = statusGroup(b.status);
              const statusClass = grupoStatus === 'approved'
                ? 'approved'
                : grupoStatus === 'cancelled'
                  ? 'cancelled'
                  : 'pending';

              const selectedStatus = b.status === 'in_progress' ? 'approved' : b.status;
              const recibo = recibosMap.get(b.id);

              const botaoConfirmar =
                b.quote_response === 'accepted' && grupoStatus === 'pending'
                  ? `<button class="confirm-booking" data-confirm-booking="${esc(b.id)}">Confirmar viagem</button>`
                  : '';

              const botaoRecibo = b.status === 'completed'
                ? `<button class="ni-receipt-button" data-receipt="${esc(b.id)}">${recibo ? 'Reimprimir recibo' : 'Gerar recibo'}</button>`
                : '';

              return `
              <tr
                data-row-status="${esc(grupoStatus)}"
                data-row-raw-status="${esc(b.status)}"
                data-row-upcoming="${grupoStatus === 'approved' && b.status !== 'completed' && new Date(`${b.travel_date}T${b.travel_time}`) >= agora ? 'yes' : 'no'}"
              >
                <td><b>${esc(b.protocol)}</b><br>${esc(b.passenger_name)}<br><small>${esc(b.phone)}</small></td>
                <td>${esc(b.origin)} → ${esc(b.destination)}<br><small>${esc(b.service_type)}</small></td>
                <td>${new Date(`${b.travel_date}T${b.travel_time}`).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</td>
                <td>
                  <input type="number" min="0" step="0.01" value="${b.distance_km ?? ''}" data-distance="${esc(b.id)}" placeholder="Km" style="width:90px;">
                </td>
                <td>
                  <input type="number" min="0" step="0.01" value="${b.fare_amount ?? ''}" data-fare="${esc(b.id)}" placeholder="R$" style="width:100px;">
                  <button class="save-fare" data-save-fare="${esc(b.id)}">Salvar</button>
                  ${b.status === 'pending' ? `<button class="send-quote" data-send-quote="${esc(b.id)}">Enviar cotação</button>` : ''}
                </td>
                <td>
                  <div class="ni-table-status">
                    <span class="ni-status ${statusClass}">${esc(statusNames[b.status]||grupoStatus)}</span>
                    ${b.status === 'in_progress' ? '<small>Em andamento</small>' : ''}
                  </div>
                </td>
                <td>
                  <strong>${resposta}</strong>
                  ${dataResposta ? `<br><small>${esc(dataResposta)}</small>` : ''}
                  ${botaoConfirmar}
                </td>
                <td>
                  <select data-status="${esc(b.id)}">
                    <option value="pending" ${selectedStatus==='pending'?'selected':''}>Em cotação</option>
                    <option value="approved" ${selectedStatus==='approved'?'selected':''}>Aprovada</option>
                    <option value="completed" ${selectedStatus==='completed'?'selected':''}>Concluída</option>
                    <option value="cancelled" ${selectedStatus==='cancelled'?'selected':''}>Cancelada</option>
                  </select>
                  <button class="save-status" data-save="${esc(b.id)}">Salvar</button>
                </td>
                <td>
                  ${botaoRecibo}
                  <button class="delete-booking" data-delete-booking="${esc(b.id)}" style="background:#a32626;color:white;border:0;padding:8px 12px;border-radius:6px;cursor:pointer;">Excluir</button>
                  ${recibo ? `<br><small>${esc(`Recibo ${receiptNumber({...recibo,issued_at:recibo.issued_at} as Receipt)}`)}</small>` : ''}
                </td>
              </tr>`;
            }).join('') || '<tr><td colspan="9">Nenhuma solicitação.</td></tr>'}
          </tbody>
        </table>
      </div>

      <div id="admin-feedback" class="feedback"></div>
    </div>
  `;

  initTripTracking(supabase, app);

  box.querySelector('#logout')!.addEventListener('click',async()=>{
    await supabase!.auth.signOut();
    renderAdmin();
  });

  box.querySelector('#refresh-admin')!.addEventListener('click',()=>{
    renderAdmin();
  });

  // Emitir ou reimprimir recibo. Um recibo já existente nunca é duplicado.
  box.querySelectorAll<HTMLButtonElement>('[data-receipt]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.receipt!;
      const reserva = reservas.find((b:any)=>b.id === id);
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      if(!reserva || reserva.status !== 'completed') return;

      if(!reserva.fare_amount || Number(reserva.fare_amount) <= 0){
        f.textContent = 'Informe e salve um valor válido para esta viagem antes de emitir o recibo.';
        f.className = 'feedback error';
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Consultando...';

      const {data:existing,error} = await supabase!.from('booking_receipts')
        .select('*')
        .eq('booking_id',id)
        .maybeSingle();

      btn.disabled = false;
      btn.textContent = existing ? 'Reimprimir recibo' : 'Gerar recibo';

      if(error){
        f.textContent = 'Não foi possível consultar o histórico de recibos.';
        f.className = 'feedback error';
        return;
      }

      if(existing){
        const win = openReceiptWindow(existing as Receipt);
        if(!win){
          f.textContent = 'Permita pop-ups no navegador para abrir o recibo.';
          f.className = 'feedback error';
          return;
        }
        f.textContent = `Recibo ${receiptNumber(existing as Receipt)} aberto para impressão ou salvamento em PDF.`;
        f.className = 'feedback success';
        return;
      }

      showReceiptModal(box,reserva);
    })
  );

  box.querySelectorAll<HTMLButtonElement>('[data-confirm-booking]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.confirmBooking!;
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      if(!confirm('O cliente aceitou a cotação. Deseja confirmar esta viagem?')) return;

      btn.disabled = true;
      btn.textContent = 'Confirmando...';

      const {data,error} = await supabase!.from('bookings')
        .update({status:'approved'})
        .eq('id',id)
        .eq('status','pending')
        .eq('quote_response','accepted')
        .select('id');

      if(error || !data?.length){
        f.textContent = 'Não foi possível confirmar. Atualize o painel e confira a resposta do cliente.';
        f.className = 'feedback error';
        btn.disabled = false;
        btn.textContent = 'Confirmar viagem';
        return;
      }

      f.textContent = 'Viagem confirmada com sucesso!';
      f.className = 'feedback success';
      await renderAdmin();
    })
  );

  box.querySelector<HTMLSelectElement>('#booking-filter')!
    .addEventListener('change',(e)=>{
      const filtro = (e.target as HTMLSelectElement).value;

      box.querySelectorAll<HTMLTableRowElement>('[data-row-status]')
        .forEach(row=>{
          const status = row.dataset.rowStatus;
          const rawStatus = row.dataset.rowRawStatus;
          const upcoming = row.dataset.rowUpcoming === 'yes';

          row.hidden = filtro === 'all'
            ? false
            : filtro === 'upcoming'
              ? !upcoming
              : filtro === 'completed'
                ? rawStatus !== 'completed'
                : status !== filtro;
        });
    });

  // Salvar distância e valor da corrida
  box.querySelectorAll<HTMLButtonElement>('[data-save-fare]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.saveFare!;
      const distanciaInput = box.querySelector<HTMLInputElement>(`[data-distance="${id}"]`)!;
      const valorInput = box.querySelector<HTMLInputElement>(`[data-fare="${id}"]`)!;
      const distanciaTexto = distanciaInput.value.trim();
      const valorTexto = valorInput.value.trim();
      const distancia = distanciaTexto === '' ? null : Number(distanciaTexto);
      const valor = valorTexto === '' ? null : Number(valorTexto);
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      if(
        (distancia !== null && (!Number.isFinite(distancia) || distancia < 0)) ||
        (valor !== null && (!Number.isFinite(valor) || valor < 0))
      ){
        f.textContent = 'Informe valores válidos. Não utilize números negativos.';
        f.className = 'feedback error';
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Salvando...';

      const {error} = await supabase!.from('bookings')
        .update({distance_km:distancia,fare_amount:valor})
        .eq('id',id);

      btn.disabled = false;
      btn.textContent = 'Salvar';

      if(error){
        f.textContent = 'Não foi possível salvar a distância e o valor. Tente novamente.';
        f.className = 'feedback error';
        return;
      }

      f.textContent = 'Distância e valor salvos com sucesso!';
      f.className = 'feedback success';
    })
  );

  // Enviar cotação com links para aceitar ou recusar
  box.querySelectorAll<HTMLButtonElement>('[data-send-quote]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.sendQuote!;
      const reserva = reservas.find((b:any)=>b.id === id);
      const distanciaInput = box.querySelector<HTMLInputElement>(`[data-distance="${id}"]`)!;
      const valorInput = box.querySelector<HTMLInputElement>(`[data-fare="${id}"]`)!;
      const distanciaTexto = distanciaInput.value.trim();
      const valorTexto = valorInput.value.trim();
      const distancia = Number(distanciaTexto);
      const valor = Number(valorTexto);
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      if(
        !reserva || !distanciaTexto || !valorTexto ||
        !Number.isFinite(distancia) || !Number.isFinite(valor) ||
        distancia < 0 || valor < 0
      ){
        f.textContent = 'Preencha uma distância e um valor válidos antes de enviar a cotação.';
        f.className = 'feedback error';
        return;
      }

      let telefone = String(reserva.phone).replace(/\D/g,'');
      if(!telefone.startsWith('55')) telefone = '55' + telefone;

      const token = crypto.randomUUID();
      const baseUrl = window.location.origin + window.location.pathname;
      const aceitarUrl = new URL(baseUrl);
      aceitarUrl.searchParams.set('cotacao',token);
      aceitarUrl.searchParams.set('resposta','aceitar');
      const recusarUrl = new URL(baseUrl);
      recusarUrl.searchParams.set('cotacao',token);
      recusarUrl.searchParams.set('resposta','recusar');

      const mensagem = `Olá, ${reserva.passenger_name}!

Aqui é da NI Transportes. Preparamos a cotação da sua viagem:

Protocolo: ${reserva.protocol}
Origem: ${reserva.origin}
Destino: ${reserva.destination}
Data: ${reserva.travel_date}
Horário: ${reserva.travel_time}
Distância: ${distancia.toLocaleString('pt-BR')} km

VALOR DA VIAGEM: ${valor.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}

Para responder à cotação, clique em uma das opções:

ACEITAR VIAGEM:
${aceitarUrl.toString()}

RECUSAR VIAGEM:
${recusarUrl.toString()}

NI TRANSPORTES
VIAGENS • EVENTOS • PARTICULAR`;

      const janela = window.open('about:blank','_blank');
      if(!janela){
        f.textContent = 'Permita pop-ups no navegador para abrir o WhatsApp.';
        f.className = 'feedback error';
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Preparando...';

      const {data,error} = await supabase!.from('bookings')
        .update({
          distance_km:distancia,
          fare_amount:valor,
          quote_token:token,
          quote_response:null,
          quote_responded_at:null
        })
        .eq('id',id)
        .eq('status','pending')
        .select('id');

      btn.disabled = false;
      btn.textContent = 'Enviar cotação';

      if(error || !data?.length){
        janela.close();
        f.textContent = 'Não foi possível salvar a cotação. Confira se a reserva ainda está Em cotação.';
        f.className = 'feedback error';
        return;
      }

      janela.location.href = `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
      f.textContent = 'Cotação preparada no WhatsApp. Confira os dados e envie a mensagem ao passageiro.';
      f.className = 'feedback success';
    })
  );

  // Excluir solicitação. O banco protege viagens que já possuem recibo.
  box.querySelectorAll<HTMLButtonElement>('[data-delete-booking]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.deleteBooking!;
      const reserva = reservas.find((b:any)=>b.id === id);
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;
      if(!reserva) return;

      const confirmar = confirm(
        `ATENÇÃO: deseja excluir definitivamente esta solicitação?\n\n`+
        `Protocolo: ${reserva.protocol}\n`+
        `Passageiro: ${reserva.passenger_name}\n\n`+
        `Essa ação apagará o registro do banco de dados e não poderá ser desfeita.`
      );
      if(!confirmar) return;

      btn.disabled = true;
      btn.textContent = 'Excluindo...';

      const {data,error} = await supabase!.from('bookings')
        .delete()
        .eq('id',id)
        .select('id');

      if(error || !data?.length){
        f.textContent = error?.code === '23503'
          ? 'Esta viagem possui recibo emitido. O registro está protegido para preservar o histórico financeiro.'
          : 'Não foi possível excluir. Verifique a permissão administrativa e tente novamente.';
        f.className = 'feedback error';
        btn.disabled = false;
        btn.textContent = 'Excluir';
        return;
      }

      f.textContent = `Solicitação ${reserva.protocol} excluída definitivamente.`;
      f.className = 'feedback success';
      await renderAdmin();
    })
  );

  // Atualizar status manualmente
  box.querySelectorAll<HTMLButtonElement>('[data-save]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.save!;
      const select = box.querySelector<HTMLSelectElement>(`[data-status="${id}"]`)!;
      const novoStatus = select.value;
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      const {data,error} = await supabase!.from('bookings')
        .update({status:novoStatus})
        .eq('id',id)
        .select('id');

      if(error || !data?.length){
        f.textContent = 'Falha ao atualizar status.';
        f.className = 'feedback error';
        return;
      }

      f.textContent = 'Status atualizado.';
      f.className = 'feedback success';
      await renderAdmin();
    })
  );
}

// Processar resposta do passageiro pelo link recebido no WhatsApp
async function respondToQuoteFromLink(){
  const params = new URLSearchParams(window.location.search);
  const token = params.get('cotacao');
  const resposta = params.get('resposta');

  if(!token || !resposta) return;

  window.history.replaceState({},'',window.location.pathname);

  if(!supabase){
    app.innerHTML = `
      <main class="wrap" style="padding:60px 20px;text-align:center;">
        <h2>Não foi possível registrar sua resposta</h2>
        <p>O sistema está temporariamente indisponível. Entre em contato com a NI Transportes pelo WhatsApp.</p>
      </main>`;
    return;
  }

  if(resposta !== 'aceitar' && resposta !== 'recusar'){
    app.innerHTML = `
      <main class="wrap" style="padding:60px 20px;text-align:center;">
        <h2>Link inválido</h2>
        <p>Não foi possível identificar sua resposta à cotação.</p>
      </main>`;
    return;
  }

  app.innerHTML = `
    <main class="wrap" style="padding:60px 20px;text-align:center;">
      <h2>Registrando sua resposta...</h2>
      <p>Aguarde um instante.</p>
    </main>`;

  const {data,error} = await supabase.rpc('respond_to_quote',{
    p_token:token,
    p_response:resposta === 'aceitar' ? 'accepted' : 'rejected'
  });

  if(error || data === 'not_available'){
    app.innerHTML = `
      <main class="wrap" style="padding:60px 20px;text-align:center;">
        <h2>Não foi possível registrar a resposta</h2>
        <p>Este link pode ser inválido, a cotação pode não estar mais disponível ou uma resposta já foi registrada.</p>
        <p>Entre em contato com a NI Transportes para confirmar.</p>
      </main>`;
    return;
  }

  const aceitou = data === 'accepted';

  app.innerHTML = `
    <main class="wrap" style="padding:60px 20px;text-align:center;">
      <div class="status-card">
        <h2>${aceitou ? 'Aceitação registrada!' : 'Cancelamento registrado!'}</h2>
        <p>${aceitou
          ? 'Obrigado! Sua aceitação da cotação foi registrada. A NI Transportes entrará em contato para confirmar o agendamento.'
          : 'Sua recusa foi registrada e a solicitação foi cancelada automaticamente. Agradecemos seu retorno.'}
        </p>
        <p><strong>NI TRANSPORTES</strong><br>VIAGENS • EVENTOS • PARTICULAR</p>
      </div>
    </main>`;
}

shell();
void respondToQuoteFromLink();

if(supabase){
  supabase.auth.onAuthStateChange((_event: string,session: {user: {id: string}} | null)=>{
    if(session) renderAdmin();
  });
}
