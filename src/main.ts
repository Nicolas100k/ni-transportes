
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import './style.css';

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
  completed:'Aprovada'
};

function statusGroup(status:string):string {
  if(status === 'in_progress' || status === 'completed') return 'approved';
  return status;
}

function shell(){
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
    <button class="btn outline" id="admin-open">Área administrativa</button>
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

  app.querySelector('#admin-open')!.addEventListener('click',()=>{
    app.querySelector('#admin')!.classList.toggle('hidden');
    app.querySelector('#admin')!.scrollIntoView({behavior:'smooth'});
  });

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

  out.innerHTML = `<div class="status-card">
    <small>${esc(b.protocol)}</small>
    <h3>${esc(statusNames[status]||status)}</h3>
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
    .select('*').order('created_at',{ascending:false}).limit(100);

  if(error){
    box.innerHTML = '<p class="feedback error">Erro ao carregar solicitações.</p>';
    return;
  }

  const reservas = rows || [];
  const agora = new Date();

  const contar = (status:string) =>
    reservas.filter((b:any)=>statusGroup(b.status) === status).length;

  const proximas = reservas.filter((b:any)=>{
    const dataViagem = new Date(`${b.travel_date}T${b.travel_time}`);
    return statusGroup(b.status) === 'approved' && dataViagem >= agora;
  }).length;

  box.innerHTML = `
    <div class="admin-top">
      <span>Olá, ${esc(profile.full_name||user.email)}</span>
      <button class="btn outline" id="logout">Sair</button>
      <button class="btn outline" id="refresh-admin">Atualizar painel</button>
    </div>

    <h3>Resumo das reservas</h3>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:18px 0;">
      <div class="card">
        <h3>${contar('pending')}</h3>
        <p>Em cotação</p>
      </div>

      <div class="card">
        <h3>${contar('approved')}</h3>
        <p>Aprovadas</p>
      </div>

      <div class="card">
        <h3>${contar('cancelled')}</h3>
        <p>Canceladas</p>
      </div>

      <div class="card">
        <h3>${proximas}</h3>
        <p>Próximas viagens</p>
      </div>
    </div>

    <h3>Solicitações de viagens</h3>

    <label style="display:block;margin:12px 0;">
      Filtrar reservas:
      <select id="booking-filter">
        <option value="all">Todas as reservas</option>
        <option value="pending">Em cotação</option>
        <option value="approved">Aprovadas</option>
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
            <th>Ações</th>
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

            const botaoConfirmar =
              b.quote_response === 'accepted' && grupoStatus === 'pending'
                ? `<button class="confirm-booking" data-confirm-booking="${esc(b.id)}">Confirmar viagem</button>`
                : '';

            return `
            <tr
              data-row-status="${esc(grupoStatus)}"
              data-row-upcoming="${grupoStatus === 'approved' && new Date(`${b.travel_date}T${b.travel_time}`) >= agora ? 'yes' : 'no'}"
            >
              <td>
                <b>${esc(b.protocol)}</b><br>
                ${esc(b.passenger_name)}<br>
                <small>${esc(b.phone)}</small>
              </td>

              <td>
                ${esc(b.origin)} → ${esc(b.destination)}<br>
                <small>${esc(b.service_type)}</small>
              </td>

              <td>${new Date(`${b.travel_date}T${b.travel_time}`).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</td>

              <td>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value="${b.distance_km ?? ''}"
                  data-distance="${esc(b.id)}"
                  placeholder="Km"
                  style="width:90px;"
                >
              </td>

              <td>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value="${b.fare_amount ?? ''}"
                  data-fare="${esc(b.id)}"
                  placeholder="R$"
                  style="width:100px;"
                >
                <button class="save-fare" data-save-fare="${esc(b.id)}">Salvar</button>
                ${b.status === 'pending' ? `
                  <button class="send-quote" data-send-quote="${esc(b.id)}">Enviar cotação</button>
                ` : ''}
              </td>

              <td>${esc(statusNames[grupoStatus]||grupoStatus)}</td>

              <td>
                <strong>${resposta}</strong>
                ${dataResposta ? `<br><small>${esc(dataResposta)}</small>` : ''}
                ${botaoConfirmar}
              </td>

              <td>
                <select data-status="${esc(b.id)}">
                  <option value="pending" ${grupoStatus==='pending'?'selected':''}>Em cotação</option>
                  <option value="approved" ${grupoStatus==='approved'?'selected':''}>Aprovada</option>
                  <option value="cancelled" ${grupoStatus==='cancelled'?'selected':''}>Cancelada</option>
                </select>
                <button class="save-status" data-save="${esc(b.id)}">Salvar</button>
              </td>

              <td>
                <button
                  class="delete-booking"
                  data-delete-booking="${esc(b.id)}"
                  style="background:#a32626;color:white;border:0;padding:8px 12px;border-radius:6px;cursor:pointer;"
                >
                  Excluir
                </button>
              </td>
            </tr>
          `}).join('') || '<tr><td colspan="9">Nenhuma solicitação.</td></tr>'}
        </tbody>
      </table>
    </div>

    <div id="admin-feedback" class="feedback"></div>
  `;

  box.querySelector('#logout')!.addEventListener('click',async()=>{
    await supabase!.auth.signOut();
    renderAdmin();
  });

  box.querySelector('#refresh-admin')!.addEventListener('click',()=>{
    renderAdmin();
  });

  // Confirmar manualmente uma viagem aceita pelo passageiro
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
          const upcoming = row.dataset.rowUpcoming === 'yes';

          row.hidden = filtro === 'all'
            ? false
            : filtro === 'upcoming'
              ? !upcoming
              : status !== filtro;
        });
    });

  // Salvar distância e valor da corrida
  box.querySelectorAll<HTMLButtonElement>('[data-save-fare]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.saveFare!;
      const distanciaInput = box.querySelector<HTMLInputElement>(
        `[data-distance="${id}"]`
      )!;
      const valorInput = box.querySelector<HTMLInputElement>(
        `[data-fare="${id}"]`
      )!;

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
        .update({
          distance_km: distancia,
          fare_amount: valor
        })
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

      const distanciaInput = box.querySelector<HTMLInputElement>(
        `[data-distance="${id}"]`
      )!;
      const valorInput = box.querySelector<HTMLInputElement>(
        `[data-fare="${id}"]`
      )!;

      const distanciaTexto = distanciaInput.value.trim();
      const valorTexto = valorInput.value.trim();

      const distancia = Number(distanciaTexto);
      const valor = Number(valorTexto);

      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      if(
        !reserva ||
        !distanciaTexto ||
        !valorTexto ||
        !Number.isFinite(distancia) ||
        !Number.isFinite(valor) ||
        distancia < 0 ||
        valor < 0
      ){
        f.textContent = 'Preencha uma distância e um valor válidos antes de enviar a cotação.';
        f.className = 'feedback error';
        return;
      }

      let telefone = String(reserva.phone).replace(/\D/g,'');

      if(!telefone.startsWith('55')){
        telefone = '55' + telefone;
      }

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

VALOR DA VIAGEM: ${valor.toLocaleString('pt-BR',{
        style:'currency',
        currency:'BRL'
      })}

Para responder à cotação, clique em uma das opções:

ACEITAR VIAGEM:
${aceitarUrl.toString()}

RECUSAR VIAGEM:
${recusarUrl.toString()}

NI TRANSPORTES
VIAGENS • EVENTOS • PARTICULAR`;

      // Abrir o WhatsApp antes de aguardar o salvamento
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
          distance_km: distancia,
          fare_amount: valor,
          quote_token: token,
          quote_response: null,
          quote_responded_at: null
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

      janela.location.href =
        `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;

      f.textContent = 'Cotação preparada no WhatsApp. Confira os dados e envie a mensagem ao passageiro.';
      f.className = 'feedback success';
    })
  );

  // Excluir solicitação definitivamente do banco de dados
  box.querySelectorAll<HTMLButtonElement>('[data-delete-booking]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const id = btn.dataset.deleteBooking!;
      const reserva = reservas.find((b:any)=>b.id === id);
      const f = box.querySelector<HTMLElement>('#admin-feedback')!;

      if(!reserva) return;

      const confirmar = confirm(
        `ATENÇÃO: deseja excluir definitivamente esta solicitação?\n\n` +
        `Protocolo: ${reserva.protocol}\n` +
        `Passageiro: ${reserva.passenger_name}\n\n` +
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
        f.textContent = 'Não foi possível excluir. Verifique a permissão administrativa e tente novamente.';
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
      const select = box.querySelector<HTMLSelectElement>(
        `[data-status="${id}"]`
      )!;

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
