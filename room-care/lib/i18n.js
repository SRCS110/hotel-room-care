// English -> Spanish for the staff interface. Applied to the rendered screen, so the
// app code stays in English. Staff-written text (tickets, comments, names) is never translated:
// anything inside an element marked data-user is skipped.

// Mexican Spanish, using the words hotel staff in Mexico use day to day:
// "reporte" (not ticket), "ama de llaves", "cuarto", "bitácora", "frigobar", "NIP", "listo".
const ES = {
  // Sign-in
  'Room Care': 'Room Care', 'Sign in to your dashboard': 'Entra a tu panel', 'Your name': 'Tu nombre', 'PIN': 'NIP',
  'Remember my name on this device': 'Recordar mi nombre en este celular', 'Sign in': 'Entrar',
  'Forgot your PIN? Ask a manager to reset it.': '¿Se te olvidó tu NIP? Pídele a un gerente que te lo cambie.',
  'Welcome back': '¡Hola de nuevo!', 'Not you?': '¿No eres tú?', 'Back': 'Regresar', 'e.g. Maria L.': 'ej. María L.',
  'Your name and PIN open more than one dashboard. Which one?': 'Tu nombre y NIP abren más de un panel. ¿A cuál quieres entrar?',
  'Enter your name.': 'Escribe tu nombre.', 'Enter your 4-digit PIN.': 'Escribe tu NIP de 4 números.',
  "That name and PIN don't match. Check both and try again.": 'El nombre y el NIP no coinciden. Revísalos y vuelve a intentar.',
  'Sign out': 'Salir', 'Loading': 'Cargando', 'Retry': 'Volver a intentar', 'Something went wrong. Try again.': 'Algo falló. Vuelve a intentar.',

  // Roles, departments, tabs
  'Front Desk': 'Recepción', 'Housekeeping': 'Ama de llaves', 'Maintenance': 'Mantenimiento', 'Manager': 'Gerente',
  'Overview': 'Resumen', 'Rooms': 'Cuartos', 'Tickets': 'Reportes', 'Queue': 'Pendientes', 'Turnover': 'Revisión', 'Log': 'Bitácora', 'Staff': 'Personal',

  // Status, priority, results
  'Open': 'Abierto', 'In progress': 'En proceso', 'On hold': 'En espera', 'Done': 'Listo',
  'Low': 'Baja', 'Normal': 'Normal', 'High': 'Alta', 'Urgent': 'Urgente', 'OOO': 'FS',
  'OK': 'Bien', 'Issue': 'Falla', 'N/A': 'N/A', 'Active': 'Activo', 'Access off': 'Sin acceso', 'Locked': 'Bloqueado',
  'Opened': 'Nuevo', 'Update': 'Actualización', 'Comment': 'Comentario', 'Closed': 'Cerrado', 'Inspection': 'Revisión',

  // Categories
  'Plumbing': 'Plomería', 'Electrical': 'Eléctrico', 'HVAC': 'Clima', 'Lock / door': 'Chapa / puerta', 'TV / tech': 'Tele / internet',
  'Furniture': 'Muebles', 'Paint / walls': 'Pintura / paredes', 'Flooring': 'Pisos', 'Appliance': 'Aparatos', 'Safety': 'Seguridad', 'Other': 'Otro',
  'Deep clean': 'Limpieza profunda', 'Linens': 'Blancos', 'Amenities': 'Amenidades', 'Odor': 'Olor', 'Special request': 'Petición especial', 'Laundry': 'Lavandería',

  // Rooms page
  'Room status': 'Estado de los cuartos', 'Property ticket': 'Reporte de área', 'Room ticket': 'Reporte de cuarto', 'All': 'Todos',
  'Open tickets': 'Reportes abiertos', 'Out of order': 'Fuera de servicio', 'Inspection due': 'Falta revisar',
  'Rooms with open tickets': 'Cuartos con reportes abiertos', 'Not inspected in 30+ days': 'Sin revisar en más de 30 días', 'Inspected this week': 'Revisados esta semana',
  'No issues': 'Sin pendientes', 'Open ticket': 'Reporte abierto', 'Not inspected': 'Sin revisar', 'Property areas': 'Áreas del hotel',
  'Lobby, elevator, parking and other spaces': 'Lobby, elevador, estacionamiento y otras áreas', 'No open tickets': 'Sin reportes abiertos',
  'Tap a room to write its ticket': 'Toca un cuarto para levantar el reporte',

  // Ticket panels
  'Send to': 'Mandar a', 'Where': 'Dónde', 'What needs attention?': '¿Qué hay que arreglar?', 'Submit ticket': 'Levantar reporte',
  'Last inspected': 'Última revisión', 'Last maintenance': 'Último mantenimiento', 'Never': 'Nunca', 'None': 'Ninguno', 'Close': 'Cerrar',
  'Room log': 'Bitácora del cuarto', 'Area log': 'Bitácora del área', 'Turnover inspection': 'Revisión de cuarto', 'Unassigned': 'Sin asignar',
  'Comment or update': 'Comentario o actualización', 'Status': 'Estado', 'Assigned to': 'Asignado a', 'Priority': 'Prioridad', 'Category': 'Tipo',
  'Department': 'Departamento', 'Room out of order': 'Cuarto fuera de servicio', 'Post update': 'Guardar', 'Post comment': 'Mandar comentario',
  'Mark done': 'Marcar como listo', 'Reopen': 'Volver a abrir', 'Take it': 'Me lo llevo', 'More fields': 'Más opciones',
  'Mark done also saves anything typed in the comment box.': 'Al marcar como listo también se guarda lo que escribiste en el comentario.',
  'What you found, what you did, parts needed': 'Qué encontraste, qué hiciste, qué refacciones se necesitan',
  "What you found, what you did, what's next": 'Qué encontraste, qué hiciste, qué falta',
  'Write a comment first': 'Primero escribe un comentario', 'Write a comment or change a field first.': 'Primero escribe un comentario o cambia algo.',
  'That ticket belongs to another department or has been archived.': 'Ese reporte es de otro departamento o ya se archivó.',
  'No tickets here.': 'No hay reportes aquí.', 'No active tickets. Nice work.': 'No hay reportes pendientes. ¡Buen trabajo!',
  'Adds to this ticket. No new ticket is created.': 'Se agrega a este reporte, no se abre uno nuevo.',
  'Posting as manager.': 'Como gerente.',

  // Tickets list
  'All active': 'Todos los pendientes', 'Mine': 'Míos', 'Completed': 'Listos', 'All departments': 'Todos los departamentos',

  // Turnover inspection
  'Room': 'Cuarto', 'Select room': 'Escoge el cuarto', 'Inspector': 'Revisó', 'Pick a room': 'Escoge un cuarto',
  "What's missing or wrong? (optional)": '¿Qué falta o qué está mal? (opcional)', 'Rest OK': 'Lo demás bien', 'Submit': 'Guardar',
  'Mark every item before submitting.': 'Marca todos los puntos antes de guardar.',
  'Linens & amenities': 'Blancos y amenidades', 'Works & present': 'Funciona y está completo', 'Clean': 'Limpieza', 'Damage': 'Daños',
  'Robes (2) present': 'Batas (2)', 'Extra blanket present': 'Cobija extra', 'Pillows present (full count)': 'Almohadas completas',
  'Towels: full set': 'Toallas completas', 'Hangers present': 'Ganchos', 'Hair dryer present': 'Secadora de pelo',
  'Iron & ironing board present': 'Plancha y burro de planchar', 'Coffee maker, pods & cups stocked': 'Cafetera, café y vasos surtidos',
  'Toiletries stocked': 'Amenidades de baño surtidas', 'TV remote present': 'Control de la tele', 'TV turns on, remote works': 'La tele prende y el control sirve',
  'Lamps present, working, not broken': 'Lámparas completas, prenden y sin daños', 'Phone & clock present': 'Teléfono y reloj',
  'Mini fridge empty & clean': 'Frigobar vacío y limpio', 'Heat / AC runs': 'Clima y calefacción funcionan', 'Bed made, linens fresh': 'Cama tendida con blancos limpios',
  'Drapes & sheers clean': 'Cortinas limpias (gruesas y delgadas)', 'Carpet clean, no stains': 'Alfombra limpia, sin manchas', 'Hard floors clean': 'Pisos limpios',
  'Furniture clean & dusted': 'Muebles limpios y sin polvo', 'Bathroom clean (toilet, sink, tub/shower)': 'Baño limpio (taza, lavabo, regadera/tina)',
  'Mirrors & glass clean': 'Espejos y vidrios limpios', 'Trash emptied': 'Basura vacía', 'No room damage (walls, doors, ceiling)': 'Cuarto sin daños (paredes, puertas, techo)',
  'No furniture damage': 'Muebles sin daños', 'No odor or smoking signs': 'Sin olores ni señas de que fumaron',

  // Property areas (defaults)
  'Lobby': 'Lobby', 'Front desk': 'Recepción', 'Elevator': 'Elevador', 'Hallways': 'Pasillos', 'Stairwells': 'Escaleras',
  'Exterior & entrance': 'Fachada y entrada', 'Parking': 'Estacionamiento', 'Laundry room': 'Lavandería', 'Back of house': 'Áreas de servicio', 'Other area': 'Otra área',

  // Log
  'Activity log': 'Bitácora', 'All rooms and areas': 'Todos los cuartos y áreas', 'All activity': 'Todo',
  'Inspections': 'Revisiones', 'Inspection issues': 'Fallas en revisiones', 'When': 'Cuándo', 'Activity': 'Qué pasó', 'Detail': 'Detalle', 'By': 'Quién',
  'No activity yet': 'Todavía no hay movimientos', 'No activity yet.': 'Todavía no hay movimientos.', 'Newest first · latest 400 events': 'Lo más reciente primero · últimos 400 movimientos',
  'Turnover inspection completed': 'Revisión de cuarto terminada', 'Turnover inspection, all OK': 'Revisión de cuarto, todo bien',

  // Manager
  'Manager overview': 'Resumen del gerente', 'Open maintenance': 'Mantenimiento abiertos', 'Open housekeeping': 'Ama de llaves abiertos', 'Urgent open': 'Urgentes abiertos',
  'Rooms out of order': 'Cuartos fuera de servicio', 'Needs attention': 'Requiere atención', 'Urgent, high, out of order, or unassigned over 24h': 'Urgentes, prioridad alta, fuera de servicio o sin asignar por más de 24 h',
  'Nothing urgent right now.': 'Nada urgente por ahora.', 'By department': 'Por departamento', 'Avg age of open': 'Días abiertos (promedio)', 'Closed last 7 days': 'Cerrados en los últimos 7 días',
  'Staff workload': 'Carga de trabajo', 'Open tickets assigned': 'Reportes abiertos asignados', 'Add staff in the Staff tab.': 'Agrega personal en la pestaña Personal.',
  'Turnover inspections': 'Revisiones de cuarto', 'Inspect a room': 'Revisar un cuarto', 'Inspected in last 7 days': 'Revisados en los últimos 7 días',
  'Inspected in last 30 days': 'Revisados en los últimos 30 días', 'Overdue (30+ days)': 'Atrasados (más de 30 días)', 'Recent activity': 'Movimientos recientes', 'Full log': 'Ver bitácora',
  'Recent inspection issues': 'Fallas recientes en revisiones', 'Missing items and damage from turnovers': 'Faltantes y daños encontrados en las revisiones',
  'No issues found on recent turnovers.': 'No hubo fallas en las revisiones recientes.',
  'Staff logins': 'Accesos del personal', 'Add a staff login': 'Dar de alta a alguien', 'They can sign in right away': 'Puede entrar de inmediato',
  'Name': 'Nombre', 'Portal': 'Área', 'Hotel': 'Hotel', 'Both hotels': 'Los dos hoteles', '4-digit PIN': 'NIP de 4 números', 'Add login': 'Dar de alta',
  'First name and last initial': 'Nombre e inicial del apellido', 'PIN set': 'NIP asignado', 'Too many wrong tries': 'Demasiados intentos fallidos',
  'Reset PIN': 'Cambiar NIP', 'Cancel': 'Cancelar', 'Save': 'Guardar', 'Turn off': 'Dar de baja', 'Turn on': 'Reactivar', 'New PIN': 'NIP nuevo',
  "Turning off access keeps the person's name on past tickets and in the log. Resetting a PIN also clears a lockout.": 'Al dar de baja a alguien, su nombre se queda en reportes anteriores y en la bitácora. Cambiar el NIP también lo desbloquea.',
  'Enter a name.': 'Escribe un nombre.', 'PIN must be exactly 4 digits.': 'El NIP debe tener 4 números.', 'PIN must be 4 digits': 'El NIP debe tener 4 números',
  'Urgent, high priority or out of order': 'Urgentes, prioridad alta o fuera de servicio', 'Hotels': 'Hoteles', 'All hotels': 'Todos los hoteles', 'This hotel only': 'Solo este hotel', 'Reported': 'Reportado',
  'Daily log': 'Bitácora diaria', 'Activity': 'Movimientos', 'Linen': 'Blancos', 'Rooms booked': 'Cuartos reservados', 'Filled in from the Stayntouch forecast.': 'Los datos vienen del pronóstico de Stayntouch.', 'Type your estimated pickup.': 'Escribe el pickup estimado.', 'Estimated pickup': 'Pickup estimado', 'Upload report': 'Subir reporte', 'Upload a forecast run for those dates.': 'Sube un pronóstico de esas fechas.', 'Room status hasn’t arrived from Stayntouch yet.': 'Todavía no llega el estado de los cuartos de Stayntouch.', 'Stayover': 'Se queda', 'Vacant': 'Vacío', 'Dirty': 'Sucio', 'Inspected': 'Inspeccionado', 'The latest update is late. Check Stayntouch.': 'La actualización de cada hora está atrasada. Revisa Stayntouch.', 'Pace': 'Ritmo de ventas', 'Event': 'Evento', 'Guest Request': 'Peticiones de huéspedes', 'Staff Concerns': 'Pendientes del personal',
  'AM Summary': 'Resumen AM', 'Events': 'Eventos', 'Notes': 'Notas', 'Bold': 'Negritas', 'Italic': 'Cursiva', 'Highlight': 'Resaltar', 'Bullet points': 'Viñetas', '• List': '• Lista', 'Formatting': 'Formato', 'Tap into a section first.': 'Primero toca una sección.', 'Select some text to highlight.': 'Selecciona texto para resaltar.', 'PM Summary': 'Resumen PM', 'NA Summary': 'Resumen de auditoría (NA)', 'Arrivals': 'Llegadas', 'Departures': 'Salidas', 'Stayovers': 'Ocupados', 'In house': 'Hospedados',
  'Note': 'Nota', 'Note for this day': 'Nota para este día', 'Optional': 'Opcional', 'Add to log': 'Agregar a la bitácora', 'Copy as email': 'Copiar como correo',
  'Nothing yet': 'Nada todavía', 'Upcoming notes': 'Notas próximas', 'Next 60 days': 'Próximos 60 días', 'Today': 'Hoy', 'Completed': 'Listo', 'Completed by': 'Hecho por',
  'No future notes yet. Pick a future date above to leave one.': 'Todavía no hay notas a futuro. Escoge una fecha más adelante para dejar una.',
  "Future date. Notes you add here will show up on this day's log.": 'Fecha futura. Las notas que agregues aquí aparecerán en la bitácora de ese día.',
  'What happened or what needs follow-up': 'Qué pasó o qué hay que darle seguimiento', 'e.g. Wedding block arriving, 12 rooms': 'ej. Llega grupo de boda, 12 cuartos',
  'Delete': 'Borrar', 'Note deleted': 'Nota borrada', 'Added to the log': 'Agregado a la bitácora', 'Saving…': 'Guardando…', 'Saved': 'Guardado',
  'Copied. Paste it into your email.': 'Copiado. Pégalo en tu correo.', 'Copy this text': 'Copia este texto', 'Write the note first.': 'Primero escribe la nota.',
  'Previous day': 'Día anterior', 'Next day': 'Día siguiente', 'Pick a date': 'Escoge una fecha', 'Delete note': 'Borrar nota',
  'Sections': 'Secciones', 'All tickets': 'Todos los reportes', 'Switch to English': 'Switch to English', 'Activity type': 'Tipo de movimiento', 'Priority ': 'Prioridad'
};

const low = d => tr(d[0].toUpperCase() + d.slice(1)).toLowerCase();
const deptOf = d => (/housekeeping/i.test(d) ? 'ama de llaves' : 'mantenimiento');

// Dynamic text (counts, names, dates). [pattern, replacer]
const PATTERNS = [
  [/^(\d+) rooms · tap a room to write a ticket$/, (m, n) => `${n} cuartos · toca un cuarto para levantar un reporte`],
  [/^(\d+) open$/, (m, n) => `${n} abierto${n === '1' ? '' : 's'}`],
  [/^Insp (\d+)d$/, (m, n) => `Rev. hace ${n} d`],
  [/^This page was last updated at (.+)$/, (m, d) => `Esta página se actualizó por última vez: ${d}`],
  [/^Floor (\d+)$/, (m, n) => `Piso ${n}`],
  [/^(\d+) to (\d+)$/, (m, a, b) => `${a} al ${b}`],
  [/^Room (.+)$/, (m, r) => `Cuarto ${r}`],
  [/^(.+) · Floor (\d+)$/, (m, h, f) => `${h} · Piso ${f}`],
  [/^(.+) · Property ticket$/, (m, h) => `${h} · Reporte de área`],
  [/^(\d+) tickets?$/, (m, n) => `${n} reporte${n === '1' ? '' : 's'}`],
  [/^Active tickets · (\d+)$/, (m, n) => `Reportes pendientes · ${n}`],
  [/^(Maintenance|Housekeeping) tickets only · urgent first$/, (m, d) => `Solo reportes de ${deptOf(d)} · urgentes primero`],
  [/^(Maintenance|Housekeeping) queue$/, (m, d) => `Pendientes de ${deptOf(d)}`],
  [/^Rooms with open (maintenance|housekeeping) tickets$/, (m, d) => `Cuartos con reportes de ${deptOf(d)}`],
  [/^Describe the issue in room (.+)$/, (m, r) => `¿Qué pasa en el cuarto ${r}?`],
  [/^Describe the issue at (.+)$/, (m, a) => `¿Qué pasa en ${low(a)}?`],
  [/^Posting as (.+) · opens a new (maintenance|housekeeping) ticket$/, (m, n, d) => `Como ${n} · abre un reporte nuevo para ${deptOf(d)}`],
  [/^(All tickets|Maintenance tickets|Housekeeping tickets) for (this room|.+) · (\d+)$/, (m, a, w, n) =>
    `${a === 'All tickets' ? 'Todos los reportes' : 'Reportes de ' + deptOf(a)} ${w === 'this room' ? 'de este cuarto' : 'de ' + low(w)} · ${n}`],
  [/^No tickets for (this room|this area) yet\.$/, (m, w) => `Todavía no hay reportes para ${w === 'this room' ? 'este cuarto' : 'esta área'}.`],
  [/^New ticket for (.+)$/, (m, w) => `Nuevo reporte para ${w.startsWith('room ') ? 'el cuarto ' + w.slice(5) : low(w)}`],
  [/^Front Desk comments open a new ticket\. (Maintenance|Housekeeping) posts updates here\.$/, (m, d) => `Los comentarios de Recepción abren un reporte nuevo. ${tr(d)} pone aquí las actualizaciones.`],
  [/^Reported (.+)$/, (m, a) => `Reportado ${tr(a)}`],
  [/^Assigned to (.+)$/, (m, n) => `Asignado a ${n}`],
  [/^(.+) · assigned (.+)$/, (m, a, b) => `${a} · asignado a ${b}`],
  [/^(.+) · unassigned$/, (m, a) => `${a} · sin asignar`],
  [/^(\d+) repl(y|ies)$/, (m, n) => `${n} respuesta${n === '1' ? '' : 's'}`],
  [/^(\d+) checks · amenities, cleanliness, damage$/, (m, n) => `${n} puntos · amenidades, limpieza y daños`],
  [/^(\d+) issues?$/, (m, n) => `${n} falla${n === '1' ? '' : 's'}`],
  [/^Last (\d) inspections$/, (m, n) => `Últimas ${n} revisiones`],
  [/^(\d+) of (\d+)$/, (m, a, b) => `${a} de ${b}`],
  [/^\+(\d+) more$/, (m, n) => `+${n} más`],
  [/^(.+) · (\d+) active logins$/, (m, h, n) => `${h} · ${n} accesos activos`],
  [/^(Front Desk|Housekeeping|Maintenance|Manager): (\d+)$/, (m, r, n) => `${tr(r)}: ${n}`],
  [/^Added by (.+), (.+)$/, (m, a, d) => `Dado de alta por ${a === 'Setup' ? 'el sistema' : a}, ${d}`],
  [/^(.+), (Front Desk|Housekeeping|Maintenance|Manager)$/, (m, n, r) => `${n}, ${tr(r)}`],
  [/^Enter (Front Desk|Housekeeping|Maintenance|Manager)$/, (m, r) => `Entrar a ${tr(r)}`],
  [/^(Add|Remove) (.+)$/, (m, a, h) => `${a === 'Add' ? 'Dar acceso a' : 'Quitar'} ${h}`],
  [/^(.+): can now use (.+)$/, (m, n, h) => `${n} ya puede entrar a ${h}`],
  [/^(.+): no longer has access to (.+)$/, (m, n, h) => `${n} ya no tiene acceso a ${h}`],
  [/^You don't have access to (.+)\. Ask a manager\.$/, (m, h) => `No tienes acceso a ${h}. Pídeselo a un gerente.`],
  [/^(.+) daily log · (.+)$/, (m, h, d) => `Bitácora diaria de ${h} · ${d}`],
  [/^Adds to (the log for )?(.+) as (.+)$/, (m, f, d, n) => `Se agrega a la bitácora del ${d} como ${n}`],
  [/^note left (.+)$/, (m, d) => `nota dejada el ${d}`],
  [/^(\d+) notes?$/, (m, n) => `${n} nota${n === '1' ? '' : 's'}`],
  [/^Now at (.+)$/, (m, h) => `Ahora estás en ${h}`],
  [/^(.+) sent to (Maintenance|Housekeeping)$/, (m, c, d) => `Reporte ${c} enviado a ${tr(d)}`],
  [/^(.+) updated$/, (m, c) => `Reporte ${c} actualizado`],
  [/^(.+) marked done$/, (m, c) => `Reporte ${c} marcado como listo`],
  [/^(.+): comment posted$/, (m, c) => `Reporte ${c}: comentario enviado`],
  [/^(.+) moved to (Maintenance|Housekeeping)$/, (m, c, d) => `Reporte ${c} pasado a ${tr(d)}`],
  [/^Room (.+) turnover saved, all OK$/, (m, r) => `Revisión del cuarto ${r} guardada, todo bien`],
  [/^Room (.+) turnover saved, (\d+) issues? noted$/, (m, r, n) => `Revisión del cuarto ${r} guardada, ${n} falla${n === '1' ? '' : 's'} anotada${n === '1' ? '' : 's'}`],
  [/^That name and PIN don't match\. Check both and try again\. (\d+) tr(y|ies) left\.$/, (m, n) => `El nombre y el NIP no coinciden. Revísalos y vuelve a intentar. Te queda${n === '1' ? '' : 'n'} ${n} intento${n === '1' ? '' : 's'}.`],
  [/^Too many wrong PINs\. (.*)$/, () => 'Demasiados intentos con NIP equivocado. Espera 15 minutos o pídele a un gerente que te cambie el NIP.'],
  [/^urgent first$/, () => 'urgentes primero'],
  [/^(\d+)h ago$/, (m, n) => `hace ${n} h`],
  [/^(\d+)d ago$/, (m, n) => `hace ${n} día${n === '1' ? '' : 's'}`],
  [/^just now$/, () => 'ahorita'],
  [/^yesterday$/, () => 'ayer'],
  [/^Turnover inspection, (\d+) issues?: (.+)$/, (m, n, list) => `Revisión de cuarto, ${n} falla${n === '1' ? '' : 's'}: ${list.split('; ').map(x => { const k = x.replace(/ \(.*\)$/, ''); return tr(k) + x.slice(k.length); }).join('; ')}`],
];

export function tr(s) {
  if (ES[s] !== undefined) return ES[s];
  for (const [re, fn] of PATTERNS) { const m = s.match(re); if (m) return fn(...m); }
  // "A · B · C": translate each part on its own (names and codes pass through unchanged)
  if (s.includes(' · ')) return s.split(' · ').map(tr).join(' · ');
  return s;
}

function trText(text) {
  const lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0], core = text.trim();
  if (!core || !/[A-Za-z]/.test(core)) return text;
  const out = tr(core);
  return out === core ? text : lead + out + trail;
}

// Translate a rendered subtree in place. Skips staff-written content (data-user).
export function translate(root, lang) {
  if (lang !== 'es' || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement?.closest('[data-user],script,style,textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) { const v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  root.querySelectorAll('[placeholder],[aria-label]').forEach(el => {
    if (el.closest('[data-user]')) return;
    for (const a of ['placeholder', 'aria-label']) { const v = el.getAttribute(a); if (v) { const t = trText(v); if (t !== v) el.setAttribute(a, t); } }
  });
  root.querySelectorAll('optgroup[label]').forEach(el => { el.label = trText(el.label); });
}
