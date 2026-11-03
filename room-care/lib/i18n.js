// English -> Spanish for the staff interface. Applied to the rendered screen, so the
// app code stays in English. Staff-written text (tickets, comments, names) is never translated:
// anything inside an element marked data-user is skipped.

const ES = {
  // Sign-in
  'Room Care': 'Room Care', 'Sign in to your dashboard': 'Inicia sesión en tu panel', 'Your name': 'Tu nombre', 'PIN': 'PIN',
  'Remember my name on this device': 'Recordar mi nombre en este dispositivo', 'Sign in': 'Iniciar sesión',
  'Forgot your PIN? Ask a manager to reset it.': '¿Olvidaste tu PIN? Pide a un gerente que lo restablezca.',
  'Welcome back': 'Bienvenido de nuevo', 'Not you?': '¿No eres tú?', 'Back': 'Atrás', 'e.g. Maria L.': 'ej. Maria L.',
  'Your name and PIN open more than one dashboard. Which one?': 'Tu nombre y PIN abren más de un panel. ¿Cuál quieres?',
  'Enter your name.': 'Escribe tu nombre.', 'Enter your 4-digit PIN.': 'Escribe tu PIN de 4 dígitos.',
  "That name and PIN don't match. Check both and try again.": 'El nombre y el PIN no coinciden. Revisa ambos e inténtalo de nuevo.',
  'Sign out': 'Cerrar sesión', 'Loading': 'Cargando', 'Retry': 'Reintentar', 'Something went wrong. Try again.': 'Algo salió mal. Inténtalo de nuevo.',

  // Roles, departments, tabs
  'Front Desk': 'Recepción', 'Housekeeping': 'Limpieza', 'Maintenance': 'Mantenimiento', 'Manager': 'Gerente',
  'Overview': 'Resumen', 'Rooms': 'Habitaciones', 'Tickets': 'Tickets', 'Queue': 'Pendientes', 'Turnover': 'Revisión', 'Log': 'Registro', 'Staff': 'Personal',

  // Status, priority, results
  'Open': 'Abierto', 'In progress': 'En proceso', 'On hold': 'En espera', 'Done': 'Terminado',
  'Low': 'Baja', 'Normal': 'Normal', 'High': 'Alta', 'Urgent': 'Urgente', 'OOO': 'FS',
  'OK': 'OK', 'Issue': 'Problema', 'N/A': 'N/A', 'Active': 'Activo', 'Access off': 'Sin acceso', 'Locked': 'Bloqueado',
  'Opened': 'Abierto', 'Update': 'Actualización', 'Comment': 'Comentario', 'Closed': 'Cerrado', 'Inspection': 'Revisión',

  // Categories
  'Plumbing': 'Plomería', 'Electrical': 'Electricidad', 'HVAC': 'Clima (A/C)', 'Lock / door': 'Cerradura / puerta', 'TV / tech': 'TV / tecnología',
  'Furniture': 'Muebles', 'Paint / walls': 'Pintura / paredes', 'Flooring': 'Pisos', 'Appliance': 'Aparato', 'Safety': 'Seguridad', 'Other': 'Otro',
  'Deep clean': 'Limpieza profunda', 'Linens': 'Ropa de cama', 'Amenities': 'Amenidades', 'Odor': 'Olor', 'Special request': 'Solicitud especial', 'Laundry': 'Lavandería',

  // Rooms page
  'Room status': 'Estado de habitaciones', 'Property ticket': 'Ticket de propiedad', 'Room ticket': 'Ticket de habitación', 'All': 'Todas',
  'Open tickets': 'Tickets abiertos', 'Out of order': 'Fuera de servicio', 'Inspection due': 'Revisión pendiente',
  'Rooms with open tickets': 'Habitaciones con tickets abiertos', 'Not inspected in 30+ days': 'Sin revisar en 30+ días', 'Inspected this week': 'Revisadas esta semana',
  'No issues': 'Sin problemas', 'Open ticket': 'Ticket abierto', 'Not inspected': 'Sin revisar', 'Property areas': 'Áreas de la propiedad',
  'Lobby, elevator, parking and other spaces': 'Lobby, elevador, estacionamiento y otros espacios', 'No open tickets': 'Sin tickets abiertos',
  'Tap a room to write its ticket': 'Toca una habitación para escribir su ticket',

  // Ticket panels
  'Send to': 'Enviar a', 'Where': 'Dónde', 'What needs attention?': '¿Qué necesita atención?', 'Submit ticket': 'Enviar ticket',
  'Last inspected': 'Última revisión', 'Last maintenance': 'Último mantenimiento', 'Never': 'Nunca', 'None': 'Ninguno', 'Close': 'Cerrar',
  'Room log': 'Registro de habitación', 'Area log': 'Registro del área', 'Turnover inspection': 'Revisión de salida', 'Unassigned': 'Sin asignar',
  'Comment or update': 'Comentario o actualización', 'Status': 'Estado', 'Assigned to': 'Asignado a', 'Priority': 'Prioridad', 'Category': 'Categoría',
  'Department': 'Departamento', 'Room out of order': 'Habitación fuera de servicio', 'Post update': 'Publicar actualización', 'Post comment': 'Publicar comentario',
  'Mark done': 'Marcar terminado', 'Reopen': 'Reabrir', 'Take it': 'Tomarlo', 'More fields': 'Más campos',
  'Mark done also saves anything typed in the comment box.': 'Marcar terminado también guarda lo escrito en el comentario.',
  'What you found, what you did, parts needed': 'Qué encontraste, qué hiciste, piezas necesarias',
  "What you found, what you did, what's next": 'Qué encontraste, qué hiciste, qué sigue',
  'Write a comment first': 'Escribe un comentario primero', 'Write a comment or change a field first.': 'Escribe un comentario o cambia un campo primero.',
  'That ticket belongs to another department or has been archived.': 'Ese ticket es de otro departamento o fue archivado.',
  'No tickets here.': 'No hay tickets aquí.', 'No active tickets. Nice work.': 'No hay tickets activos. ¡Buen trabajo!',
  'Adds to this ticket. No new ticket is created.': 'Se agrega a este ticket. No se crea un ticket nuevo.',
  'Posting as manager.': 'Publicando como gerente.',

  // Tickets list
  'All active': 'Todos activos', 'Mine': 'Míos', 'Completed': 'Terminados', 'All departments': 'Todos los departamentos',

  // Turnover inspection
  'Room': 'Habitación', 'Select room': 'Elige habitación', 'Inspector': 'Inspector', 'Pick a room': 'Elige una habitación',
  "What's missing or wrong? (optional)": '¿Qué falta o está mal? (opcional)', 'Rest OK': 'Resto OK', 'Submit': 'Enviar',
  'Mark every item before submitting.': 'Marca cada punto antes de enviar.',
  'Linens & amenities': 'Ropa de cama y amenidades', 'Works & present': 'Funciona y está presente', 'Clean': 'Limpieza', 'Damage': 'Daños',
  'Robes (2) present': 'Batas (2) presentes', 'Extra blanket present': 'Cobija extra presente', 'Pillows present (full count)': 'Almohadas completas',
  'Towels: full set': 'Toallas: juego completo', 'Hangers present': 'Ganchos presentes', 'Hair dryer present': 'Secadora de pelo presente',
  'Iron & ironing board present': 'Plancha y burro presentes', 'Coffee maker, pods & cups stocked': 'Cafetera, cápsulas y vasos surtidos',
  'Toiletries stocked': 'Artículos de baño surtidos', 'TV remote present': 'Control de TV presente', 'TV turns on, remote works': 'TV enciende, control funciona',
  'Lamps present, working, not broken': 'Lámparas presentes, funcionan, sin daños', 'Phone & clock present': 'Teléfono y reloj presentes',
  'Mini fridge empty & clean': 'Mini refri vacío y limpio', 'Heat / AC runs': 'Calefacción / A/C funciona', 'Bed made, linens fresh': 'Cama tendida, sábanas limpias',
  'Drapes & sheers clean': 'Cortinas y visillos limpios', 'Carpet clean, no stains': 'Alfombra limpia, sin manchas', 'Hard floors clean': 'Pisos limpios',
  'Furniture clean & dusted': 'Muebles limpios y sin polvo', 'Bathroom clean (toilet, sink, tub/shower)': 'Baño limpio (inodoro, lavabo, tina/regadera)',
  'Mirrors & glass clean': 'Espejos y vidrios limpios', 'Trash emptied': 'Basura vaciada', 'No room damage (walls, doors, ceiling)': 'Sin daños en la habitación (paredes, puertas, techo)',
  'No furniture damage': 'Sin daños en muebles', 'No odor or smoking signs': 'Sin olores ni señales de fumar',

  // Property areas (defaults)
  'Lobby': 'Lobby', 'Front desk': 'Recepción', 'Elevator': 'Elevador', 'Hallways': 'Pasillos', 'Stairwells': 'Escaleras',
  'Exterior & entrance': 'Exterior y entrada', 'Parking': 'Estacionamiento', 'Laundry room': 'Cuarto de lavandería', 'Back of house': 'Área de servicio', 'Other area': 'Otra área',

  // Log
  'Activity log': 'Registro de actividad', 'All rooms and areas': 'Todas las habitaciones y áreas', 'All activity': 'Toda la actividad',
  'Inspections': 'Revisiones', 'Inspection issues': 'Problemas de revisión', 'When': 'Cuándo', 'Activity': 'Actividad', 'Detail': 'Detalle', 'By': 'Por',
  'No activity yet': 'Sin actividad aún', 'No activity yet.': 'Sin actividad aún.', 'Newest first · latest 400 events': 'Más recientes primero · últimos 400 eventos',
  'Turnover inspection completed': 'Revisión de salida completada', 'Turnover inspection, all OK': 'Revisión de salida, todo OK',

  // Manager
  'Manager overview': 'Resumen del gerente', 'Open maintenance': 'Mantenimiento abierto', 'Open housekeeping': 'Limpieza abierta', 'Urgent open': 'Urgentes abiertos',
  'Rooms out of order': 'Habitaciones fuera de servicio', 'Needs attention': 'Necesita atención', 'Urgent, high, out of order, or unassigned over 24h': 'Urgentes, altas, fuera de servicio o sin asignar por más de 24 h',
  'Nothing urgent right now.': 'Nada urgente por ahora.', 'By department': 'Por departamento', 'Avg age of open': 'Antigüedad promedio', 'Closed last 7 days': 'Cerrados en 7 días',
  'Staff workload': 'Carga del personal', 'Open tickets assigned': 'Tickets abiertos asignados', 'Add staff in the Staff tab.': 'Agrega personal en la pestaña Personal.',
  'Turnover inspections': 'Revisiones de salida', 'Inspect a room': 'Revisar habitación', 'Inspected in last 7 days': 'Revisadas en los últimos 7 días',
  'Inspected in last 30 days': 'Revisadas en los últimos 30 días', 'Overdue (30+ days)': 'Atrasadas (30+ días)', 'Recent activity': 'Actividad reciente', 'Full log': 'Registro completo',
  'Recent inspection issues': 'Problemas recientes de revisión', 'Missing items and damage from turnovers': 'Artículos faltantes y daños de las revisiones',
  'No issues found on recent turnovers.': 'Sin problemas en revisiones recientes.',
  'Staff logins': 'Accesos del personal', 'Add a staff login': 'Agregar acceso', 'They can sign in right away': 'Pueden iniciar sesión de inmediato',
  'Name': 'Nombre', 'Portal': 'Portal', 'Hotel': 'Hotel', 'Both hotels': 'Ambos hoteles', '4-digit PIN': 'PIN de 4 dígitos', 'Add login': 'Agregar acceso',
  'First name and last initial': 'Nombre e inicial del apellido', 'PIN set': 'PIN asignado', 'Too many wrong tries': 'Demasiados intentos fallidos',
  'Reset PIN': 'Restablecer PIN', 'Cancel': 'Cancelar', 'Save': 'Guardar', 'Turn off': 'Desactivar', 'Turn on': 'Activar', 'New PIN': 'PIN nuevo',
  "Turning off access keeps the person's name on past tickets and in the log. Resetting a PIN also clears a lockout.": 'Desactivar el acceso conserva el nombre en tickets anteriores y en el registro. Restablecer el PIN también quita el bloqueo.',
  'Enter a name.': 'Escribe un nombre.', 'PIN must be exactly 4 digits.': 'El PIN debe tener exactamente 4 dígitos.', 'PIN must be 4 digits': 'El PIN debe tener 4 dígitos',
  'Sections': 'Secciones', 'All tickets': 'Todos los tickets', 'Switch to English': 'Switch to English', 'Activity type': 'Tipo de actividad', 'Priority ': 'Prioridad'
};

// Dynamic text (counts, names, dates). [pattern, replacer]
const PATTERNS = [
  [/^(\d+) rooms · tap a room to write a ticket$/, (m, n) => `${n} habitaciones · toca una habitación para escribir un ticket`],
  [/^(\d+) open$/, (m, n) => `${n} abierto${n === '1' ? '' : 's'}`],
  [/^Insp (\d+)d$/, (m, n) => `Rev. hace ${n} d`],
  [/^Floor (\d+)$/, (m, n) => `Piso ${n}`],
  [/^(\d+) to (\d+)$/, (m, a, b) => `${a} a ${b}`],
  [/^Room (.+)$/, (m, r) => `Habitación ${r}`],
  [/^(.+) · Floor (\d+)$/, (m, h, f) => `${h} · Piso ${f}`],
  [/^(.+) · Property ticket$/, (m, h) => `${h} · Ticket de propiedad`],
  [/^(\d+) tickets?$/, (m, n) => `${n} ticket${n === '1' ? '' : 's'}`],
  [/^Active tickets · (\d+)$/, (m, n) => `Tickets activos · ${n}`],
  [/^(Maintenance|Housekeeping) tickets only · urgent first$/, (m, d) => `Solo tickets de ${tr(d).toLowerCase()} · urgentes primero`],
  [/^(Maintenance|Housekeeping) queue$/, (m, d) => `Pendientes de ${tr(d).toLowerCase()}`],
  [/^Rooms with open (maintenance|housekeeping) tickets$/, (m, d) => `Habitaciones con tickets de ${tr(d[0].toUpperCase() + d.slice(1)).toLowerCase()}`],
  [/^Describe the issue in room (.+)$/, (m, r) => `Describe el problema en la habitación ${r}`],
  [/^Describe the issue at (.+)$/, (m, a) => `Describe el problema en ${tr(a[0].toUpperCase() + a.slice(1)).toLowerCase()}`],
  [/^Posting as (.+) · opens a new (maintenance|housekeeping) ticket$/, (m, n, d) => `Publicando como ${n} · abre un ticket nuevo de ${tr(d[0].toUpperCase() + d.slice(1)).toLowerCase()}`],
  [/^(All tickets|Maintenance tickets|Housekeeping tickets) for (this room|.+) · (\d+)$/, (m, a, w, n) =>
    `${a === 'All tickets' ? 'Todos los tickets' : 'Tickets de ' + tr(a.split(' ')[0]).toLowerCase()} de ${w === 'this room' ? 'esta habitación' : tr(w[0].toUpperCase() + w.slice(1)).toLowerCase()} · ${n}`],
  [/^No tickets for (this room|this area) yet\.$/, (m, w) => `Aún no hay tickets para ${w === 'this room' ? 'esta habitación' : 'esta área'}.`],
  [/^New ticket for (.+)$/, (m, w) => `Nuevo ticket para ${w.startsWith('room ') ? 'habitación ' + w.slice(5) : tr(w[0].toUpperCase() + w.slice(1)).toLowerCase()}`],
  [/^Front Desk comments open a new ticket\. (Maintenance|Housekeeping) posts updates here\.$/, (m, d) => `Los comentarios de Recepción abren un ticket nuevo. ${tr(d)} publica actualizaciones aquí.`],
  [/^Reported (.+)$/, (m, a) => `Reportado ${tr(a)}`],
  [/^Assigned to (.+)$/, (m, n) => `Asignado a ${n}`],
  [/^(.+) · assigned (.+)$/, (m, a, b) => `${a} · asignado a ${b}`],
  [/^(.+) · unassigned$/, (m, a) => `${a} · sin asignar`],
  [/^(\d+) repl(y|ies)$/, (m, n) => `${n} respuesta${n === '1' ? '' : 's'}`],
  [/^(\d+) checks · amenities, cleanliness, damage$/, (m, n) => `${n} puntos · amenidades, limpieza, daños`],
  [/^(\d+) issues?$/, (m, n) => `${n} problema${n === '1' ? '' : 's'}`],
  [/^Last (\d) inspections$/, (m, n) => `Últimas ${n} revisiones`],
  [/^(\d+) of (\d+)$/, (m, a, b) => `${a} de ${b}`],
  [/^\+(\d+) more$/, (m, n) => `+${n} más`],
  [/^(.+) · (\d+) active logins$/, (m, h, n) => `${h} · ${n} accesos activos`],
  [/^(Front Desk|Housekeeping|Maintenance|Manager): (\d+)$/, (m, r, n) => `${tr(r)}: ${n}`],
  [/^Added by (.+), (.+)$/, (m, a, d) => `Agregado por ${a === 'Setup' ? 'Configuración' : a}, ${d}`],
  [/^(.+), (Front Desk|Housekeeping|Maintenance|Manager)$/, (m, n, r) => `${n}, ${tr(r)}`],
  [/^Enter (Front Desk|Housekeeping|Maintenance|Manager)$/, (m, r) => `Entrar a ${tr(r)}`],
  [/^Now at (.+)$/, (m, h) => `Ahora en ${h}`],
  [/^(.+) sent to (Maintenance|Housekeeping)$/, (m, c, d) => `${c} enviado a ${tr(d)}`],
  [/^(.+) updated$/, (m, c) => `${c} actualizado`],
  [/^(.+) marked done$/, (m, c) => `${c} marcado como terminado`],
  [/^(.+): comment posted$/, (m, c) => `${c}: comentario publicado`],
  [/^(.+) moved to (Maintenance|Housekeeping)$/, (m, c, d) => `${c} pasado a ${tr(d)}`],
  [/^Room (.+) turnover saved, all OK$/, (m, r) => `Revisión de la habitación ${r} guardada, todo OK`],
  [/^Room (.+) turnover saved, (\d+) issues? noted$/, (m, r, n) => `Revisión de la habitación ${r} guardada, ${n} problema${n === '1' ? '' : 's'} anotado${n === '1' ? '' : 's'}`],
  [/^That name and PIN don't match\. Check both and try again\. (\d+) tr(y|ies) left\.$/, (m, n) => `El nombre y el PIN no coinciden. Revisa ambos e inténtalo de nuevo. Quedan ${n} intento${n === '1' ? '' : 's'}.`],
  [/^Too many wrong PINs\. (.*)$/, () => 'Demasiados PIN incorrectos. Espera 15 minutos o pide a un gerente que restablezca tu PIN.'],
  [/^urgent first$/, () => 'urgentes primero'],
  [/^(\d+)h ago$/, (m, n) => `hace ${n} h`],
  [/^(\d+)d ago$/, (m, n) => `hace ${n} d`],
  [/^just now$/, () => 'justo ahora'],
  [/^yesterday$/, () => 'ayer'],
  [/^Turnover inspection, (\d+) issues?: (.+)$/, (m, n, list) => `Revisión de salida, ${n} problema${n === '1' ? '' : 's'}: ${list.split('; ').map(x => { const k = x.replace(/ \(.*\)$/, ''); return tr(k) + x.slice(k.length); }).join('; ')}`],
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
