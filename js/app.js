/* Dentalis · amostra demonstrativa
   "Backend" simulado no navegador: auth, db, agenda, notify + UI comum.
   Nada é enviado para servidor algum. */
(function () {
  'use strict';
  var LS_USER = 'dentalis_user', LS_DB = 'dentalis_db_v1', LS_GCAL = 'dentalis_gcal';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var qs = new URLSearchParams(location.search);

  /* ---------------- AUTH ---------------- */
  var auth = {
    user: function () { try { return JSON.parse(localStorage.getItem(LS_USER)); } catch (e) { return null; } },
    login: function (nome, email) {
      var u = { nome: nome.trim(), email: email.trim().toLowerCase(), desde: new Date().toISOString() };
      localStorage.setItem(LS_USER, JSON.stringify(u));
      return u;
    },
    logout: function () { localStorage.removeItem(LS_USER); location.href = 'login.html'; },
    guard: function () {
      if (page === 'login.html') return;
      if (qs.get('demo') === '1' && !auth.user()) auth.login('Visitante Demo', 'demo@dentalis.demo');
      if (!auth.user()) location.replace('login.html?next=' + encodeURIComponent(page + location.search));
    },
    first: function () { var u = auth.user(); return u ? u.nome.split(' ')[0] : ''; }
  };
  auth.guard();

  /* ---------------- DB (dados fictícios) ---------------- */
  var seed = {
    servicos: [
      { id: 'avaliacao', cat: 'implantes', nome: 'Avaliação digital com tomografia', dur: 60, preco: 0, tag: 'Gratuita na 1ª consulta', icone: 'scan', desc: 'Consulta com implantodontista, tomografia 3D e escaneamento intraoral para montar o seu plano digital.' },
      { id: 'implante', cat: 'implantes', nome: 'Implante unitário guiado', dur: 90, preco: 3490, tag: 'Cirurgia guiada', icone: 'implant', desc: 'Substitui um dente perdido com implante de titânio posicionado por guia cirúrgico impresso em 3D.' },
      { id: 'protocolo', cat: 'implantes', nome: 'Prótese protocolo · dentes fixos em 24h', dur: 180, preco: 18900, tag: 'Carga imediata', icone: 'layers', desc: 'Arcada completa fixa sobre 4 a 6 implantes. Você sai com dentes fixos em até 24 horas.' },
      { id: 'enxerto', cat: 'implantes', nome: 'Enxerto ósseo e levantamento de seio', dur: 90, preco: 2200, tag: 'Biomateriais', icone: 'shield', desc: 'Reconstrução óssea com biomaterial para receber implantes com segurança.' },
      { id: 'coroa', cat: 'protese', nome: 'Coroa em zircônia (CAD/CAM)', dur: 60, preco: 2690, tag: 'Fresada na clínica', icone: 'box', desc: 'Coroa desenhada no computador e fresada em zircônia, com cor e forma naturais.' },
      { id: 'lentes', cat: 'estetica', nome: 'Lentes de contato dental', dur: 120, preco: 1890, tag: 'Por dente', icone: 'sparkles', desc: 'Facetas ultrafinas em porcelana, planejadas com ensaio digital do sorriso.' },
      { id: 'clareamento', cat: 'estetica', nome: 'Clareamento a laser', dur: 60, preco: 890, tag: 'Sessão única', icone: 'zap', desc: 'Clareamento de consultório com gel de alta performance e proteção da gengiva.' },
      { id: 'limpeza', cat: 'clinica', nome: 'Limpeza e manutenção de implantes', dur: 45, preco: 260, tag: 'A cada 6 meses', icone: 'activity', desc: 'Profilaxia, controle de placa e revisão periódica dos implantes e próteses.' }
    ],
    profissionais: [
      { id: 'rafael', nome: 'Dr. Rafael Bertolini', esp: 'Implantodontia e cirurgia guiada', cro: 'CRO-RS 00000 (fictício)', foto: 'img/dr-rafael.webp', anos: 18, implantes: 4200, servs: ['avaliacao', 'implante', 'protocolo', 'enxerto'] },
      { id: 'henrique', nome: 'Dr. Henrique Zanella', esp: 'Prótese sobre implantes e CAD/CAM', cro: 'CRO-RS 00001 (fictício)', foto: 'img/dr-henrique.webp', anos: 14, implantes: 2900, servs: ['avaliacao', 'protocolo', 'coroa', 'limpeza'] },
      { id: 'camila', nome: 'Dra. Camila Fontana', esp: 'Estética e reabilitação oral', cro: 'CRO-RS 00002 (fictício)', foto: 'img/dra-camila.webp', anos: 9, implantes: 1300, servs: ['avaliacao', 'lentes', 'clareamento', 'coroa', 'limpeza'] }
    ],
    depoimentos: [
      { nome: 'Ivone M.', cidade: 'Caxias do Sul', texto: 'Usei dentadura por 12 anos. Entrei de manhã e saí no outro dia com dentes fixos. Hoje como churrasco sem medo.', trat: 'Protocolo superior', nota: 5 },
      { nome: 'Celso R.', cidade: 'Farroupilha', texto: 'Me mostraram na tela onde cada implante ia ficar antes da cirurgia. Nem precisei de pontos. Recuperação muito tranquila.', trat: 'Cirurgia guiada', nota: 5 },
      { nome: 'Luciana P.', cidade: 'Caxias do Sul', texto: 'Atendimento impecável do início ao fim. O escaneamento substituiu aquela massa horrível de moldagem. Recomendo de olhos fechados.', trat: 'Implante unitário', nota: 5 },
      { nome: 'Antônio e Neusa', cidade: 'Bento Gonçalves', texto: 'Fizemos o tratamento juntos. A equipe explicou cada etapa e as parcelas couberam no nosso orçamento.', trat: 'Protocolo inferior', nota: 5 }
    ],
    clientes: [
      { id: 'c1', nome: 'Marlene Tonietto', fone: '(54) 9 0000-1001', origem: 'Instagram', etapa: 'Planejamento' },
      { id: 'c2', nome: 'Jair Pezzi', fone: '(54) 9 0000-1002', origem: 'Google', etapa: 'Cirurgia agendada' },
      { id: 'c3', nome: 'Rosane Dal Bó', fone: '(54) 9 0000-1003', origem: 'Indicação', etapa: 'Prótese final' },
      { id: 'c4', nome: 'Valdir Casagrande', fone: '(54) 9 0000-1004', origem: 'Quiz do site', etapa: 'Avaliação' },
      { id: 'c5', nome: 'Simone Guerra', fone: '(54) 9 0000-1005', origem: 'Google', etapa: 'Manutenção' }
    ],
    agendamentos: []
  };
  (function seedAgendamentos() {
    var base = new Date(); base.setHours(0, 0, 0, 0);
    var plano = [[0, '08:00', 'c2', 'implante', 'rafael'], [0, '10:30', 'c4', 'avaliacao', 'rafael'], [0, '14:00', 'c3', 'protocolo', 'henrique'], [0, '16:30', 'c5', 'limpeza', 'camila'], [1, '09:00', 'c1', 'avaliacao', 'henrique'], [2, '08:00', 'c2', 'coroa', 'henrique'], [3, '15:00', 'c5', 'clareamento', 'camila']];
    plano.forEach(function (p, i) {
      var d = new Date(base); d.setDate(d.getDate() + p[0]);
      if (d.getDay() === 0) d.setDate(d.getDate() + 1);
      var c = seed.clientes.filter(function (x) { return x.id === p[2]; })[0];
      seed.agendamentos.push({ id: 'a' + (i + 1), data: ymd(d), hora: p[1], servId: p[3], profId: p[4], cliente: c.nome, email: '', origem: c.origem, criado: new Date(Date.now() - (i + 2) * 3600e3).toISOString(), seed: true });
    });
  })();

  var db = {
    load: function () {
      var raw = localStorage.getItem(LS_DB);
      if (raw) { try { return JSON.parse(raw); } catch (e) { } }
      localStorage.setItem(LS_DB, JSON.stringify(seed));
      return JSON.parse(JSON.stringify(seed));
    },
    save: function (data) { localStorage.setItem(LS_DB, JSON.stringify(data)); },
    get: function (col) { return db.load()[col] || []; },
    add: function (col, item) { var d = db.load(); (d[col] = d[col] || []).push(item); db.save(d); return item; },
    servico: function (id) { return db.get('servicos').filter(function (s) { return s.id === id; })[0]; },
    prof: function (id) { return db.get('profissionais').filter(function (p) { return p.id === id; })[0]; },
    reset: function () { localStorage.removeItem(LS_DB); }
  };

  /* ---------------- AGENDA ---------------- */
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  var agenda = {
    horarios: function (dataStr, profId) {
      var d = new Date(dataStr + 'T12:00:00'), dow = d.getDay();
      if (dow === 0) return [];
      var fim = dow === 6 ? 12 : 18, out = [];
      var hoje = new Date(), ehHoje = ymd(hoje) === dataStr;
      var ocupados = db.get('agendamentos').filter(function (a) { return a.data === dataStr && a.profId === profId; }).map(function (a) { return a.hora; });
      for (var h = 8; h < fim; h++) {
        ['00', '30'].forEach(function (m) {
          if (h === 12) return;
          var hora = pad(h) + ':' + m, livre = hash(dataStr + profId + hora) % 3 !== 0;
          if (ehHoje && (h * 60 + +m) <= hoje.getHours() * 60 + hoje.getMinutes() + 60) livre = false;
          if (ocupados.indexOf(hora) > -1) livre = false;
          out.push({ hora: hora, livre: livre });
        });
      }
      return out;
    },
    criar: function (dados) {
      var ag = Object.assign({ id: 'a' + Date.now(), criado: new Date().toISOString(), origem: 'Site' }, dados);
      db.add('agendamentos', ag);
      return ag;
    },
    datas: function (ag) {
      var s = db.servico(ag.servId), ini = ag.data.replace(/-/g, '') + 'T' + ag.hora.replace(':', '') + '00';
      var dt = new Date(ag.data + 'T' + ag.hora + ':00'); dt.setMinutes(dt.getMinutes() + (s ? s.dur : 60));
      var fim = ymd(dt).replace(/-/g, '') + 'T' + pad(dt.getHours()) + pad(dt.getMinutes()) + '00';
      return { ini: ini, fim: fim };
    },
    gcalUrl: function (ag) {
      var s = db.servico(ag.servId), p = db.prof(ag.profId), t = agenda.datas(ag);
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
        '&text=' + encodeURIComponent('Dentalis · ' + (s ? s.nome : 'Consulta')) +
        '&dates=' + t.ini + '/' + t.fim +
        '&details=' + encodeURIComponent('Consulta com ' + (p ? p.nome : 'equipe Dentalis') + '. Chegue 10 minutos antes e traga seus exames.\n\nAgendamento demonstrativo (site de amostra).') +
        '&location=' + encodeURIComponent('Dentalis · Centro Avançado de Implantes Dentários, Caxias do Sul - RS') +
        '&ctz=America/Sao_Paulo';
    },
    ics: function (ag) {
      var s = db.servico(ag.servId), p = db.prof(ag.profId), t = agenda.datas(ag);
      var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dentalis//Amostra//PT-BR', 'BEGIN:VEVENT',
        'UID:' + ag.id + '@dentalis.demo', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
        'DTSTART;TZID=America/Sao_Paulo:' + t.ini, 'DTEND;TZID=America/Sao_Paulo:' + t.fim,
        'SUMMARY:Dentalis · ' + (s ? s.nome : 'Consulta'), 'DESCRIPTION:Consulta com ' + (p ? p.nome : 'equipe Dentalis') + ' (agendamento demonstrativo)',
        'LOCATION:Dentalis\\, Caxias do Sul - RS', 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Lembrete Dentalis', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }));
      a.download = 'dentalis-consulta.ics'; document.body.appendChild(a); a.click(); a.remove();
    }
  };

  /* ---------------- NOTIFY ---------------- */
  var notify = function (msg, tipo) {
    var box = document.querySelector('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast ' + (tipo || 'ok');
    t.innerHTML = icon(tipo === 'erro' ? 'x' : tipo === 'info' ? 'bell' : 'check') + '<span>' + msg + '</span>';
    box.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('in'); });
    setTimeout(function () { t.classList.remove('in'); setTimeout(function () { t.remove(); }, 400); }, 3800);
  };

  /* ---------------- ÍCONES (SVG inline, traço) ---------------- */
  var P = {
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v3M15 19v3M2 15h3M2 9h3M19 15h3M19 9h3M9 2v3M9 19v3"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4M17 5h4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    tooth: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7 .5 3 1 6.5 3 6.5s2-4 4-4 2 4 4 4 2.5-3.5 3-6.5c.5-2.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
    implant: '<path d="M8 2.5h8a3 3 0 0 1 3 3c0 2-1.2 3.5-2.5 3.5h-9C6.2 9 5 7.5 5 5.5a3 3 0 0 1 3-3z"/><path d="M8.5 9h7l-1.2 10L12 21.5 9.7 19z"/><path d="M8.8 12.5h6.4M9.2 16h5.6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>', zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    insta: '<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>', chevL: '<path d="m15 18-6-6 6-6"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>', play: '<path d="m6 3 14 9-14 9z"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', google: '<path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.1a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.8-1.7 2.7-4.1 2.7-7z"/><path d="M12 21.5c2.6 0 4.7-.9 6.3-2.3l-3.1-2.4c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5a9.5 9.5 0 0 0 8.5 5.2z"/><path d="M6.7 13.8a5.7 5.7 0 0 1 0-3.6V7.7H3.5a9.5 9.5 0 0 0 0 8.6z"/><path d="M12 6.3c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.5 9.5 0 0 0 3.5 7.7l3.2 2.5C7.4 8 9.5 6.3 12 6.3z"/>'
  };
  function icon(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.tooth) + '</svg>'; }

  /* ---------------- FORMATOS ---------------- */
  var fmt = {
    brl: function (v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: v % 1 ? 2 : 0 }); },
    dataLonga: function (s) { return new Date(s + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); },
    dataCurta: function (s) { return new Date(s + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', ''); },
    ymd: ymd
  };

  /* ---------------- UI COMUM ---------------- */
  var NAV = [
    ['index.html', 'Início'], ['servicos.html', 'Tratamentos'], ['tecnologia.html', 'Tecnologia'], ['protocolo.html', 'Dentes em 24h'],
    ['sobre.html', 'Equipe'], ['contato.html', 'Contato'], ['painel.html', 'Painel']
  ];
  function header() {
    var u = auth.user();
    var links = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (page === n[0] ? ' class="on" aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('');
    var h = document.createElement('header');
    h.className = 'site-head';
    h.innerHTML = '<div class="wrap head-in">' +
      '<a class="brand" href="index.html" aria-label="Dentalis, início"><img src="img/logo-mark.webp" alt="Dentalis" width="120" height="62"></a>' +
      '<nav class="nav" aria-label="Principal">' + links + '</nav>' +
      '<div class="head-act">' +
      '<button class="user-chip" type="button" data-menu-user aria-haspopup="true"><span class="av">' + (u ? u.nome.charAt(0).toUpperCase() : '?') + '</span><span class="un">' + (u ? auth.first() : '') + '</span></button>' +
      '<div class="user-pop glass" hidden><p><b>' + (u ? u.nome : '') + '</b><small>' + (u ? u.email : '') + '</small></p><a href="painel.html">' + icon('activity') + 'Meu tratamento</a><a href="painel.html#empresario">' + icon('trend') + 'Visão do empresário</a><button type="button" data-logout>' + icon('logout') + 'Sair</button></div>' +
      '<a class="btn btn-blue btn-sm hide-sm" href="agenda.html">Agendar avaliação</a>' +
      '<button class="burger" type="button" aria-label="Abrir menu" aria-expanded="false">' + icon('menu') + '</button>' +
      '</div></div>' +
      '<div class="mnav"><nav>' + NAV.map(function (n, i) { return '<a href="' + n[0] + '" style="--i:' + i + '"' + (page === n[0] ? ' class="on"' : '') + '><span>0' + (i + 1) + '</span>' + n[1] + '</a>'; }).join('') +
      '<a href="quiz.html" style="--i:7"><span>08</span>Quiz do implante</a></nav>' +
      '<div class="mnav-foot"><a class="btn btn-blue" href="agenda.html">' + icon('calendar') + 'Agendar avaliação</a><button class="btn btn-ghost" type="button" data-logout>' + icon('logout') + 'Sair</button></div></div>';
    document.body.prepend(h);
    var burger = h.querySelector('.burger');
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open); burger.innerHTML = icon(open ? 'x' : 'menu');
    });
    var pop = h.querySelector('.user-pop');
    h.querySelector('[data-menu-user]').addEventListener('click', function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; });
    document.addEventListener('click', function (e) { if (!pop.contains(e.target)) pop.hidden = true; });
    h.querySelectorAll('[data-logout]').forEach(function (b) { b.addEventListener('click', auth.logout); });
    var onScroll = function () { h.classList.toggle('solid', scrollY > 30); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  function footer() {
    var f = document.createElement('footer');
    f.className = 'site-foot';
    f.innerHTML = '<div class="wrap foot-grid">' +
      '<div><img src="img/logo-light.webp" alt="Dentalis Odontologia Integrada" class="foot-logo" width="180" height="115"><p class="muted">Centro Avançado de Implantes Dentários. Tecnologia digital a serviço de sorrisos que duram uma vida.</p></div>' +
      '<div><h4>Navegação</h4>' + NAV.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + '</a>'; }).join('') + '</div>' +
      '<div><h4>Experiências</h4><a href="quiz.html">Quiz: sou candidato?</a><a href="protocolo.html#calculadora">Calculadora de parcelas</a><a href="tecnologia.html">Planejamento digital</a><a href="agenda.html">Agenda online</a></div>' +
      '<div><h4>Clínica</h4><p class="muted">' + icon('pin') + 'R. Amábile César Vial, 894<br>Jardim Eldorado · Caxias do Sul/RS</p><p class="muted">' + icon('clock') + 'Seg a sex 8h às 18h · Sáb 8h às 12h</p><a href="https://www.instagram.com/dentalisodontologiaintegrada/" target="_blank" rel="noopener">' + icon('insta') + '@dentalisodontologiaintegrada</a></div>' +
      '</div><div class="wrap foot-bot"><span>© ' + new Date().getFullYear() + ' Dentalis Odontologia Integrada</span><span class="demo-tag">Site demonstrativo · dados fictícios</span></div>';
    document.body.appendChild(f);
  }
  function whatsapp() {
    var b = document.createElement('button');
    b.className = 'wa-fab'; b.type = 'button'; b.setAttribute('aria-label', 'Conversa no WhatsApp (simulada)');
    b.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8.6-.1 1.9-.8 2.2-1.6s.3-1.4.2-1.6-.3-.2-.6-.4z"/></svg>';
    b.addEventListener('click', chatSimulado);
    document.body.appendChild(b);
  }
  function modal(html, cls) {
    var m = document.createElement('div');
    m.className = 'modal ' + (cls || '');
    m.innerHTML = '<div class="modal-bg" data-close></div><div class="modal-box glass" role="dialog" aria-modal="true"><button class="modal-x" type="button" data-close aria-label="Fechar">' + icon('x') + '</button>' + html + '</div>';
    document.body.appendChild(m);
    requestAnimationFrame(function () { m.classList.add('in'); });
    var close = function () { m.classList.remove('in'); setTimeout(function () { m.remove(); }, 300); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    m.querySelectorAll('[data-close]').forEach(function (x) { x.addEventListener('click', close); });
    m.close = close;
    return m;
  }
  function chatSimulado() {
    var m = modal('<div class="chat"><div class="chat-head"><img src="img/favicon.png" alt=""><div><b>Dentalis</b><small><i class="dot"></i> online agora · conversa simulada</small></div></div>' +
      '<div class="chat-body"><div class="msg in">Olá, ' + (auth.first() || 'tudo bem') + '! 👋 Aqui é a Júlia, da recepção da Dentalis. Como posso ajudar?</div>' +
      '<div class="chips"><button type="button">Quero avaliar implante</button><button type="button">Quanto custa o protocolo?</button><button type="button">Endereço e horários</button></div></div>' +
      '<form class="chat-form"><input type="text" placeholder="Digite sua mensagem..." aria-label="Mensagem"><button class="btn btn-blue btn-icon" aria-label="Enviar">' + icon('send') + '</button></form>' +
      '<p class="chat-note">Demonstração: nenhuma mensagem é enviada de verdade.</p></div>', 'modal-chat');
    var body = m.querySelector('.chat-body');
    var respostas = {
      'implant': 'Perfeito! A primeira avaliação inclui tomografia 3D e escaneamento digital. Posso reservar um horário pela nossa agenda online. 😉 <a href="agenda.html?serv=avaliacao">Abrir agenda</a>',
      'protocolo': 'O protocolo começa em R$ 18.900 por arcada (valor fictício), em até 36x. Faça uma simulação na <a href="protocolo.html#calculadora">calculadora de parcelas</a>.',
      'endere': 'Estamos na R. Amábile César Vial, 894, Jardim Eldorado, Caxias do Sul. Seg a sex, 8h às 18h, e sábado, 8h às 12h.'
    };
    function responder(txt) {
      body.insertAdjacentHTML('beforeend', '<div class="msg out">' + txt.replace(/</g, '&lt;') + '</div><div class="msg in typing"><i></i><i></i><i></i></div>');
      body.scrollTop = body.scrollHeight;
      setTimeout(function () {
        var t = body.querySelector('.typing'); if (!t) return;
        var low = txt.toLowerCase(), r = 'Anotado! Uma pessoa da nossa equipe continuaria a conversa por aqui. Quer já <a href="agenda.html">escolher um horário</a>?';
        Object.keys(respostas).forEach(function (k) { if (low.indexOf(k) > -1) r = respostas[k]; });
        if (low.indexOf('custa') > -1 || low.indexOf('preço') > -1) r = respostas.protocolo;
        t.classList.remove('typing'); t.innerHTML = r; body.scrollTop = body.scrollHeight;
      }, 1100);
    }
    m.querySelectorAll('.chips button').forEach(function (b) { b.addEventListener('click', function () { responder(b.textContent); }); });
    m.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var i = this.querySelector('input'); if (i.value.trim()) { responder(i.value.trim()); i.value = ''; } });
  }
  function reveal(root) {
    var els = (root || document).querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  function counters(root) {
    var els = (root || document).querySelectorAll('[data-count]');
    var run = function (el) {
      var alvo = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = null, dur = 1800;
      var step = function (ts) {
        if (!t0) t0 = ts; var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = (alvo * e).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } }); }, { threshold: 0.5 });
    els.forEach(function (e) { io.observe(e); });
  }
  function hydrateIcons(root) {
    (root || document).querySelectorAll('i[data-i]').forEach(function (el) { el.outerHTML = icon(el.dataset.i, el.className); });
  }
  function tilt() {
    if (matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('[data-tilt]').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 5) + 'deg) rotateY(' + (x * 6) + 'deg)';
        c.style.setProperty('--mx', (x + 0.5) * 100 + '%'); c.style.setProperty('--my', (y + 0.5) * 100 + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateIcons();
    if (page !== 'login.html') { header(); footer(); whatsapp(); }
    document.querySelectorAll('[data-wa]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); chatSimulado(); }); });
    reveal(); counters(); tilt();
  });

  window.D = { auth: auth, db: db, agenda: agenda, notify: notify, icon: icon, fmt: fmt, modal: modal, reveal: reveal, icons: hydrateIcons, counters: counters, chat: chatSimulado, gcal: { get: function () { return localStorage.getItem(LS_GCAL) === '1'; }, set: function (v) { localStorage.setItem(LS_GCAL, v ? '1' : '0'); } } };
})();
