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
