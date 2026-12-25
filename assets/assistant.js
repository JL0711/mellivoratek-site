/* Mellivora assistant: a rule-based helper that answers from the site's own copy and prepares quote
   requests, in English, Chinese and Spanish. It calls no outside service.
   Prices appear only if window.MELLIVORA_PRICES is loaded. */
(function () {
  const L = (en, zh, es) => ({ en, zh, es });
  const CONTACT = { phone: '(909) 506-3866 ext. 305', email: 'sales@mellivoratek.com', address: '717 S Brea Canyon Rd Ste 9, Diamond Bar, CA 91789' };
  const LINES = {
    security: { name: 'Honey Badger', page: 'honey-badger.html', label: L('Security (Honey Badger)', '安防（Honey Badger）', 'Seguridad (Honey Badger)'),
      overview: L('Honey Badger covers AI video monitoring, perimeter alerts, access control and license plate recognition, thermal alerts, voice warnings, and patrol robots and drones.', 'Honey Badger 做 AI 视频监控、周界预警、门禁和车牌识别、热成像预警、语音警示，以及巡逻机器人和无人机。', 'Honey Badger abarca videovigilancia con IA, alertas de perímetro, control de acceso y reconocimiento de placas, alertas térmicas, avisos de voz, y robots y drones de rondín.') },
    operations: { name: 'Wolvy', page: 'wolvy.html', label: L('Operations (Wolvy)', '运营（Wolvy）', 'Operaciones (Wolvy)'),
      overview: L('Wolvy covers process automation, KPI dashboards, decision support, inventory tracking, stacking safety, EHS and consulting.', 'Wolvy 做流程自动化、运营看板、决策支持、库存追踪、堆放安全、EHS（环境、健康与安全）和方案咨询。', 'Wolvy abarca automatización de procesos, tableros de KPI, apoyo a decisiones, rastreo de inventario, seguridad de estibas, EHS y consultoría.') },
    it: { name: 'IT Infrastructure', page: 'it-infrastructure.html', label: L('IT Infrastructure', 'IT Infrastructure', 'IT Infrastructure'),
      overview: L('We plan LANs, 10G fiber, CAT6 and Wi-Fi, MDF / IDF rooms, edge gateways and firewalls, cross-border links and high availability, and we provide 24/7 monitoring and remote support, cybersecurity, automated backup, camera networks, servers and cloud, and day-to-day IT support.', '我们规划局域网、万兆光纤、CAT6 和 Wi-Fi、MDF / IDF 机房、边缘网关和防火墙、跨境连接和高可用，并提供 7×24 小时监控与远程支持、网络安全、自动备份、监控安防网络、服务器与云，以及日常 IT 支持。', 'Planeamos redes LAN, fibra 10G, CAT6 y Wi-Fi, cuartos MDF / IDF, gateways de borde y firewalls, enlaces transfronterizos y alta disponibilidad, y damos monitoreo 24/7 y soporte remoto, ciberseguridad, respaldo automatizado, redes de cámaras, servidores y nube, y soporte de TI diario.') },
  };
  const INDUSTRY = {
    warehouse: { label: L('Warehousing & Logistics', '仓储物流', 'Almacenaje y logística'), re: /warehous|logistic|3pl|distribution|仓|物流|almac[eé]n|bodega|log[ií]stic|distribuci[oó]n/i },
    manufacturing: { label: L('Manufacturing & Industrial', '制造与工业', 'Manufactura e industria'), re: /manufactur|factory|industrial|plant|工厂|制造|车间|f[aá]brica|manufactura|planta/i },
    commercial: { label: L('Commercial & Residential', '商业与住宅', 'Comercial y residencial'), re: /commercial|residential|office|retail|\bstores?\b|apartment|\bhome|商业|住宅|办公|店|公寓|小区|comercial|residencial|oficina|tienda|departamento|apartamento|\bcasa\b/i },
    education: { label: L('Education & Institutions', '教育与公共机构', 'Educación e instituciones'), re: /school|education|campus|college|university|institution|学校|校园|机构|教育|escuela|colegio|universidad|educaci[oó]n|instituci[oó]n/i },
  };
  const SIZE = {
    s: L('Under 10,000 sq ft', '1,000 平米以下', 'Menos de 10,000 pies²'), m: L('10,000–50,000 sq ft', '1,000–5,000 平米', '10,000–50,000 pies²'),
    l: L('50,000–150,000 sq ft', '5,000–15,000 平米', '50,000–150,000 pies²'), xl: L('Over 150,000 sq ft', '15,000 平米以上', 'Más de 150,000 pies²'),
  };
  // the IT services the client listed on 2026-12-11: what people call them
  const MONITORING = /24\s*\/\s*7|7\s*[x×]\s*24|around the clock|remote(ly)? (it )?(support|fix|troubleshoot)|proactive\s+(it\s+)?(monitor|support)|proactive\s+(it|maintenance)\b|\bit support\s+(is\s+)?proactive|\bsupport\s+is\s+proactive|(network|server) monitor|health (check|report)|全天候|远程支持|远程运维|远程排障|主动监控|soporte remoto|monitoreo (proactivo|24|de (la )?red|de servidores)|soporte (de ti )?proactivo|soporte proactivo de ti/i;
  // 2026-12-14: the passive / proactive topics come first, so they must leave alone questions about the visitor's own equipment,
  // our other products, and "passive" as a hardware word (passive PoE, passive fiber, passive infrared)
  const guard = (re, skip) => ({ test: t => !skip.test(t) && re.test(t) });
  const NOT_COMPARISON = /\badd\b|\balready\b|\bcurrent|\bwolvy\b|\bit infrastructure\b|integrat|connect|compatib|existing|work(s|ing)? with|upgrad|retrofit|replac|\brobots?\b|\bdrones?\b|thermal|\bptz\b|\bnvr\b|\bpoe\b|\b\d+ ?mp\b|\bip\b|anal[oó]g|接入|兼容|升级|对接|现有|机器人|无人机|热成像|integrar|conectar|compatible|existente|t[eé]rmic/i;
  const NOT_PASSIVE_TERM = /passive (poe|optical|fib(er|re)|infrared|pir|splitter|cooling|cabl|network)|被动(式)?(红外|光|PoE|光纤)|pasiv[oa]s? (poe|[oó]ptic|infrarroj)/i;
  const CYBER = /cyber|zero.?trust|\bmfa\b|\b2fa\b|two.?factor|multi.?factor|security audit|access polic|hack|ransomware|phishing|网络安全|零信任|多因素|双因素|安全审计|黑客|勒索|钓鱼|ciberseguridad|confianza cero|multifactor|dos factores|auditor[ií]a de seguridad|hacke/i;
  const BACKUP = /back.?up|restore|data loss|lost (my |our )?(data|files)|数据备份|备份|恢复数据|数据丢|copia de seguridad|respaldo de (datos|archivos)|restaurar|p[eé]rdida de datos/i;
  const NVR = /\bnvr\b|\bip cam|poe cam|video recorder|camera (cabling|network|wiring)|录像机|网络摄像头|摄像头(布线|网络)|c[aá]maras? ip|grabador(a)? de video|cableado de c[aá]maras/i;
  const CLOUD = /cloud|hybrid|on.?prem|\bscal(e|able|ability|ing)\b|more servers|server capacity|云|扩容|nube|escalab|servidores locales|m[aá]s servidores/i;
  const NEEDS = {
    security: { robot: [L('Security robots', '安防机器人', 'Robots de seguridad'), /robot|patrol|机器人|巡逻|rond[ií]n|patrulla/i], thermal: [L('Thermal alerts', '热成像预警', 'Alertas térmicas'), /thermal|\bheat\b|temperature|\bfire(?!wall)|热成像|温度|火灾|火警|火情|t[eé]rmic|temperatura|incendio/i],
      voice: [L('Voice warnings', '语音警示', 'Avisos de voz'), /voice|speaker|warning|喇叭|语音|广播|\bvoz\b|altavoz|bocina/i], alarms: [L('Alarm sensors', '报警传感器', 'Sensores de alarma'), /alarm|sensor|panic|报警|传感|alarma|p[aá]nico/i] },
    operations: { stacking: [L('Stacking & rack safety', '堆放与货架安全', 'Apilamiento y racks'), /stack|rack safety|堆|货架|estiba|apilad|estanter/i], dashboard: [L('KPI dashboard', '运营看板', 'Tablero de KPI'), /dashboard|kpi|performance|看板|绩效|报表|tablero|indicador|desempe[ñn]o|reportes?\b/i],
      inventory: [L('Inventory tracking', '库存追踪', 'Rastreo de inventario'), /inventory|stock|库存|inventario|existencias/i], quickbooks: [L('QuickBooks sync', 'QuickBooks 对接', 'Conexión con QuickBooks'), /quickbooks|accounting|财务|记账|contabilidad/i],
      permissions: [L('Staff & permissions', '员工与权限', 'Empleados y permisos'), /permission|employee|role|权限|员工管理|permisos|gesti[oó]n de empleados/i], automation: [L('Automation & robotics', '自动化与机器人', 'Automatización y robótica'), /automat|robot|自动化|机器人|automatiz|rob[oó]tic/i] },
    it: { cabling: [L('Cabling', '布线', 'Cableado'), /cabl|cat ?6|fiber|布线|光纤|网线|fibra/i], wifi: [L('Wi-Fi', '无线网络', 'Wi-Fi'), /wi-?fi|wireless|无线|inal[aá]mbric/i], rooms: [L('MDF / IDF room', 'MDF / IDF 机房', 'Cuarto MDF / IDF'), /mdf|idf|server room|机房|机柜|(cuarto|sala) de servidores/i],
      firewall: [L('Firewall & gateway', '防火墙与网关', 'Firewall y gateway'), /firewall|gateway|防火墙|网关|cortafuegos/i], crossborder: [L('Cross-border link', '跨境连接', 'Enlace transfronterizo'), /cross.?border|overseas|china|跨境|海外|回传|transfronteriz|extranjero/i],
      support: [L('Day-to-day IT support', '日常 IT 支持', 'Soporte de TI diario'), /support|helpdesk|help desk|运维|支持|soporte|mesa de ayuda/i],
      // the services the client listed on 2026-12-11
      monitoring: [L('24/7 monitoring', '7×24 小时监控', 'Monitoreo 24/7'), MONITORING], cyber: [L('Cybersecurity', '网络安全', 'Ciberseguridad'), CYBER],
      backup: [L('Backup & recovery', '备份与恢复', 'Respaldo y recuperación'), BACKUP], nvr: [L('Camera network & NVR', '摄像头网络与 NVR', 'Red de cámaras y NVR'), NVR],
      cloud: [L('Servers & cloud', '服务器与云', 'Servidores y nube'), CLOUD] },
  };
  // Specific subjects come first: the first pattern that matches wins.
  const topic = (re, line, link, en, zhText, esText) => ({ re, line, link, text: L(en, zhText, esText) });
  const TOPICS = [
    // 2026-12-14: passive vs proactive
    topic(guard(/(normal|regular|ordinary|standard|traditional|typical|conventional|basic|usual)\s+(cameras?|cctv|video|surveillance)\s+(systems?|compan\w+|install\w*|setups?|providers?|security)|(normal|regular|ordinary|standard|traditional|typical|conventional|basic|usual)\s+(security|surveillance)\s+(systems?|compan\w+|providers?|setups?)\b|\b(differen\w*|versus|vs\.?|better than|unlike|set (you|us) apart)\b[\s\S]{0,50}\b(you|your|yours|mellivora|honey badger)\b[\s\S]{0,40}\b(cameras?|cctv|surveillance|security)|\b(you|your|mellivora)\b[\s\S]{0,40}\b(differen\w*|versus|vs\.?|better than)\b[\s\S]{0,30}\b(cameras?|cctv|surveillance|security)|\bbetter than\s+(a |an |my |our |the |normal |regular |plain )*(cctv|cameras?|surveillance)|how are you (different|better)|what makes you (different|special|better)|why not just (buy|get|install)\s+(some\s+|a\s+|more\s+)?(security\s+)?(cameras?|cctv)|(普通|传统|一般|常规)(的)?(监控|摄像头|摄像机|安防)[\s\S]{0,10}(区别|不同|差别|不一样)|(区别|不同|差别|不一样)[\s\S]{0,12}(普通|传统|一般|常规)(的)?(监控|摄像|安防)|(你们|贵司|您们)[\s\S]{0,8}(和|与|跟|比)[\s\S]{0,10}(监控|摄像头|安防)[\s\S]{0,10}(区别|不同|差别|优势)|(监控|摄像头|安防)[\s\S]{0,6}(和|与|跟)[\s\S]{0,4}(你们|贵司)[\s\S]{0,6}(区别|不同|差别)|diferen\w*[\s\S]{0,40}(c[aá]maras?|videovigilancia|vigilancia|cctv|sistema de seguridad)[\s\S]{0,30}(normal(es)?|com[uú]n(es)?|tradicional(es)?|convencional(es)?|ustedes|su empresa)|(videovigilancia|sistemas? de seguridad|sistemas? de c[aá]maras) (normal(es)?|com[uú]n(es)?|tradicional(es)?|convencional(es)?)|en qu[eé] se diferencian?|qu[eé] los hace diferentes|por qu[eé] no (solo )?(comprar|instalar) c[aá]maras/i, NOT_COMPARISON), null, 'index.html#proactive',
      'Many camera systems today are passive: they record, and someone reviews the footage after the incident. Ours is proactive: the cameras analyze live video, a person verifies the alert, the site speaker warns on the spot, the manager is told, and the video is still kept as a record. Results depend on the site\u2019s equipment, camera views and response plan.',
      '如今不少摄像头系统是被动式的：负责录像，事情发生之后才有人回看。我们的系统是主动式的：摄像头实时分析画面，由人核实警报，现场喇叭当场警告，管理者会收到通知，录像同样保留作记录。实际效果取决于现场的设备、摄像头视角和应急预案。',
      'Hoy muchos sistemas de cámaras son pasivos: graban, y alguien revisa el video después del incidente. Nuestro sistema es proactivo: las cámaras analizan el video en vivo, una persona verifica la alerta, el altavoz del sitio advierte en el momento, el gerente recibe el aviso y el video se conserva como registro. Los resultados dependen del equipamiento, de los ángulos de las cámaras y del plan de respuesta de cada sitio.'),
    topic(guard(/^(?![\s\S]*(proactive\s+(it\s+)?(monitor|support)|monitoreo\s+(proactivo|24)|soporte\s+(de\s+ti\s+)?proactivo|soporte\s+proactivo\s+de\s+ti|主动(式)?监控))[\s\S]*(\bproactive(ly)?\b|\bpassive(ly)?\b|\breactive\b|主动|被动|\bproactiv[oa]s?\b|\bpasiv[oa]s?\b|\breactiv[oa]s?\b)/i, { test: t => MONITORING.test(t) || NOT_PASSIVE_TERM.test(t) }), null, 'index.html#proactive',
      'Proactive means the system does not wait for someone to look. AI analyzes live video and flags what breaks your site\u2019s rules, a person verifies the alert, and the site speaker warns on the spot. A passive system records, and people review it later. We keep the record too. In IT, proactive means health is tracked around the clock and an engineer is alerted when a warning appears.',
      '“主动式”是指系统不等人来看。AI 实时分析画面，标出违反现场规定的情况，由人核实警报，现场喇叭当场警告。“被动式”系统负责录像，要靠人事后回看；我们同样保留录像。在 IT 方面，主动式是指 7×24 小时掌握运行状态，出现预警时提醒工程师。',
      'Proactivo significa que el sistema no espera a que alguien mire. La IA analiza el video en vivo y señala lo que rompe las reglas de su sitio, una persona verifica la alerta y el altavoz del sitio advierte en el momento. Un sistema pasivo graba, y las personas lo revisan después. Nosotros también conservamos el registro. En TI, proactivo significa que el estado de la red, los servidores y las computadoras se vigila día y noche y un ingeniero recibe la alerta cuando aparece una advertencia.'),
    // the IT services the client listed on 2026-12-11: each answer points at its animation
    topic(MONITORING, 'it', 'it-infrastructure.html#scene-monitor',
      'Around the clock, we track the health of the network, servers and computers. When something starts to go wrong, an engineer is alerted and fixes it remotely.', '我们 7×24 小时掌握网络、服务器和电脑的运行状态。一出现故障苗头，工程师就会收到提醒并远程处理。', 'Vigilamos día y noche el estado de la red, los servidores y las computadoras. Cuando algo empieza a fallar, un ingeniero recibe la alerta y lo resuelve a distancia.'),
    topic(CYBER, 'it', 'it-infrastructure.html#scene-zerotrust',
      'Multi-layered firewalls, zero-trust access (no device or account is trusted by default), multi-factor authentication and regular security audits.', '多层防火墙、零信任访问（默认不信任任何设备和账号）、多因素认证和定期安全审计。', 'Firewalls en varias capas, acceso de confianza cero (ningún equipo ni cuenta es de confianza por defecto), autenticación multifactor y auditorías de seguridad periódicas.'),
    topic(BACKUP, 'it', 'it-infrastructure.html#scene-backup',
      'Important data is backed up automatically, on site and in the cloud. If a server fails, a standby takes over and the data is restored from the latest copy.', '重要数据自动备份，本地一份、云端一份。服务器一旦故障，备用服务器接管，再用最新的备份恢复数据。', 'Los datos importantes se respaldan solos, en el sitio y en la nube. Si falla un servidor, uno de reserva toma el relevo y los datos se restauran desde la copia más reciente.'),
    topic(NVR, 'it', 'it-infrastructure.html#scene-cameras',
      'We put HD IP cameras, NVR recorders and door access on one well-planned network, with power and data over a single cable (PoE).', '我们把高清网络摄像头、NVR 录像机和门禁接入同一张规划好的网络，一根网线同时供电和传数据（PoE）。', 'Ponemos cámaras IP HD, grabadores NVR y control de puertas en una sola red bien planeada, con energía y datos por un solo cable (PoE).'),
    topic(CLOUD, 'it', 'it-infrastructure.html#scene-scale',
      'We manage on-premise servers and the cloud together, so capacity can be added as the business grows, without starting over.', '我们把本地服务器和云端统一管理，业务增长时直接扩容，不用推倒重来。', 'Administramos juntos los servidores locales y la nube, para sumar capacidad cuando el negocio crece, sin empezar de cero.'),
    topic(/fail.?over|disaster|recovery|back.?up|high.?availab|redundan|outage|internet (goes |went |is )?(down|out)|\bisps?\b|(two|second|backup) (internet )?providers?|双线|双运营商|sin internet|se cay[oó] (el )?internet|dos proveedores|容灾|备份|高可用|断网|respaldo|recuperaci[oó]n|desastre|alta disponibilidad|ca[ií]da de (la )?red/i, 'it', 'it-infrastructure.html#scene-failover',
      'High-availability architecture and disaster recovery: two internet providers with automatic failover, structured cabling, copies of important data and a plan for getting back to work. The animation shows a line failing over.', '高可用架构和容灾：双运营商线路自动切换、综合布线，重要数据另存一份，并有恢复计划。页面上的动画演示了线路切换。', 'Alta disponibilidad y recuperación ante desastres: dos proveedores de internet con conmutación automática, cableado estructurado, copias de los datos importantes y un plan para volver al trabajo. La animación muestra cómo se cambia de línea.'),
    topic(/firewall|gateway|防火墙|网关|cortafuegos/i, 'it', 'it-infrastructure.html#edge-security',
      'Smart edge gateways and next-generation firewalls protect the connection between your site and the outside.', '智能边缘网关和下一代防火墙，守住现场和外网之间的连接。', 'Gateways de borde inteligentes y firewalls de nueva generación protegen la conexión entre su sitio y el exterior.'),
    topic(/cross.?border|overseas|跨境|海外|回传|transfronteriz|extranjero|retorno de datos/i, 'it', 'it-infrastructure.html#cross-border',
      'We support secure, reliable cross-border connectivity for sites that work with teams abroad.', '我们支持安全稳定的跨境连接，方便和海外团队协作。', 'Apoyamos una conectividad transfronteriza segura y confiable para sitios que trabajan con equipos en el extranjero.'),
    topic(/\bmdf\b|\bidf\b|server room|机房|机柜|(cuarto|sala) de (servidores|comunicaciones)/i, 'it', 'it-infrastructure.html#server-rooms',
      'We plan and build out MDF / IDF rooms: racks, power, cooling and tidy cabling.', '我们规划和搭建 MDF / IDF 机房：机柜、供电、散热和整齐的布线。', 'Planeamos y montamos cuartos MDF / IDF: racks, energía, enfriamiento y cableado ordenado.'),
    // the scenarios added on 12-08: each answer points at its animation
    topic(/climb(s|ed|ing)?\b.{0,24}(wall|fence|gate|barrier)|(wall|fence|gate|barrier).{0,24}climb|jump(s|ed|ing)?\b.{0,12}(wall|fence|gate)|trespass|翻墙|翻越|爬墙|翻围墙|翻栏杆|跳墙|salt(a|ar|an|e|ó)\b.{0,12}(muro|valla|cerca|barda|reja)|escalar/i, 'security', 'honey-badger.html#scene-climb',
      'The camera notices when someone climbs over a wall or a fence. The speaker warns the person on the spot, the manager gets an alert, and the event is saved as a clip with a log.', '摄像头发现有人翻越围墙或栅栏时，现场喇叭当场警示，管理者也会收到提醒，事件连同视频和记录一并保存。', 'La cámara detecta cuando alguien salta un muro o una valla. El altavoz avisa a la persona en el momento, el gerente recibe una alerta y el evento se guarda como clip con su registro.'),
    topic(/smoking|cigar|\bvap(e|ing)\b|抽烟|吸烟|香烟|烟头|fumar|fumando|cigarr/i, 'security', 'honey-badger.html#scene-smoking',
      'The camera spots someone smoking in a no-smoking area. The speaker responds, the manager gets an alert, and the event is logged with a snapshot.', '摄像头发现有人在禁烟区抽烟，现场喇叭会发出提醒，管理者也会收到通知，事件连同截图一起存档。', 'La cámara detecta a alguien fumando en una zona prohibida. El altavoz responde, el gerente recibe una alerta y el evento queda registrado con una imagen.'),
    topic(/speed|too fast|forklift|\bmph\b|超速|车速|限速|叉车|开太快|velocidad|demasiado r[aá]pido|montacargas/i, 'security', 'honey-badger.html#scene-speed',
      'Cameras measure how fast forklifts, people and cars are moving. Anyone over the limit hears the speaker, and the manager is told.', '摄像头测量叉车、人员和汽车的速度。超速时，现场喇叭会发出警示，管理者也会收到通知。', 'Las cámaras miden la velocidad de montacargas, personas y autos. Quien pase el límite escucha el altavoz, y se avisa al gerente.'),
    topic(/attendance|clock.?in|time ?clock|face.{0,12}(door|unlock|entry)|unlock|考勤|打卡|刷脸|人脸门禁|开门记录|asistencia|fichar|checador|reloj checador/i, 'security', 'honey-badger.html#scene-access',
      'Staff open the door with a face, a card or a code. Every entry is logged, unknown faces stay locked out and the manager is told, and the arrival times become the attendance sheet.', '员工刷脸、刷卡或输密码开门，每次开门都有记录；陌生人门不开并通知管理者；到岗时间自动汇总成考勤表。', 'El personal abre con el rostro, una tarjeta o un código. Cada entrada se registra, los rostros desconocidos se quedan afuera y se avisa al responsable, y las horas de llegada forman la hoja de asistencia.'),
    topic(/helmet|hard ?hat|safety vest|hi.?vis|\bppe\b|safety gear|安全帽|背心|反光衣|劳保|casco|chaleco|equipo de (protecci|seguridad)/i, 'operations', 'wolvy.html#scene-ppe',
      'Cameras check helmets and safety vests at the edge of the work area. Anyone missing one hears a reminder on the spot, and the supervisor is told.', '摄像头在作业区入口检查安全帽和安全背心，缺哪样当场语音提醒，并通知安全主管。', 'Las cámaras revisan casco y chaleco a la entrada del área de trabajo. A quien le falte algo se le avisa en el momento, y se informa al supervisor.'),
    topic(/tarp|tarpaulin|\bcovers?\b.{0,12}goods|goods.{0,12}cover|防水布|篷布|苫布|雨布|盖好|\blonas?\b/i, 'operations', 'wolvy.html#scene-tarp',
      'Cameras check that goods stored outside are fully covered. If a sheet comes loose, the yard speaker and the supervisor are told before the rain gets in.', '摄像头检查室外货物是否被防水布完整盖住。如果有一块布松开，会在雨水进来之前，由货场喇叭播报提醒，并通知主管。', 'Las cámaras revisan que la mercancía al aire libre esté bien cubierta. Si una lona se suelta, se avisa por el altavoz y al supervisor antes de que entre la lluvia.'),
    topic(/\bdocks?\b|loading bay|truck driver|which door|月台|装卸口|卸货口|卡车司机|调度|\bandenes\b|\band[eé]n\b|conductor/i, 'operations', 'wolvy.html#scene-dock',
      'The cameras at every dock come together on one screen. When a dock is free, the next driver gets the number by phone, and the yard sign and speaker say the same.', '所有月台的摄像头画面汇总到一块屏幕，哪个月台空出来，下一位司机的手机会收到月台号，货场显示屏和喇叭也给出同样的提示。', 'Las cámaras de todos los andenes se reúnen en una pantalla. Cuando uno queda libre, el siguiente conductor recibe el número en su teléfono, y el letrero y el altavoz del patio dicen lo mismo.'),
    topic(/\bfell\b|\bfall(s|en)?\b|slipp|person down|man down|what.{0,12}(doing|happening)|摔倒|跌倒|倒地|人员行为|在干什么|ca[ií]da|se cay[oó]|qu[eé] (est[aá]n )?haciendo/i, 'operations', 'wolvy.html#scene-activity',
      'The camera sees people and AI describes what they are doing. If someone falls, the speaker responds and the shift supervisor is alerted, and every event can be searched later.', '摄像头看到人，AI 说明他们在做什么；有人摔倒，现场喇叭提醒并通知当班主管，所有事件之后都能搜索。', 'La cámara ve a las personas y la IA describe lo que hacen. Si alguien cae, el altavoz responde y se alerta al supervisor del turno, y cada evento se puede buscar después.'),
    topic(/evidence|footage|recording|playback|search.*video|damage|vandal|取证|录像|回放|证据|破坏|evidencia|grabaci[oó]n|grabaciones|da[ñn]o|vandal/i, 'security', 'honey-badger.html#scene-evidence',
      'Events are marked on the timeline, so you can find the moment and export a clip. The animation walks through it.', '事件会标在时间轴上，可以直接找到那一刻并导出片段。页面上的动画一步步演示。', 'Los eventos quedan marcados en la línea de tiempo para encontrar el momento y exportar el video. La animación lo muestra paso a paso.'),
    topic(/\bfac(e|es|ial)\b|(search|find|look ?up).*plate|plate.*(search|history|look ?up)|人脸|以图搜|车牌.{0,4}(检索|查询|搜索)|(查|搜).{0,4}车牌|rostros?|facial|(busc|b[uú]squeda).{0,14}placas?|placas?.{0,14}(busc|b[uú]squeda|historial)/i, 'security', 'honey-badger.html#scene-search',
      'Faces and license plates are organized so you can search them and jump straight to the footage. Use it with proper notice and permission.', '人脸和车牌整理成可检索的记录，点一下就跳到对应录像。使用时要做好告知并取得许可。', 'Rostros y placas se organizan para buscarlos y saltar directo a la grabación. Debe usarse con los avisos y permisos correspondientes.'),
    topic(/\bdeter|warn (them |him |her )?off|voice warning|talk.?down|siren|speaker|lights? and sound|驱离|喊话|喊停|语音|声光|广播|disua|ahuyent|aviso de voz|altavoz|sirena|bocina/i, 'security', 'honey-badger.html#scene-deter',
      'When AI raises an alert, a guard can speak through the site speaker and switch on alarm and lights. The animation shows the sequence.', 'AI 报警后，值守人员可以用现场喇叭喊话，并打开警报和灯光。页面上的动画演示整个过程。', 'Cuando la IA lanza una alerta, un guardia puede hablar por el altavoz del sitio y encender alarma y luces. La animación muestra la secuencia.'),
    topic(/perimeter|fence|intru|trespass|climb|周界|围墙|围栏|翻越|翻墙|翻爬|入侵|闯入|per[ií]metro|\b(la|una) cerca\b(?! de)|\bbarda|\breja|intrus|saltar(se)? la/i, 'security', 'honey-badger.html#scene-perimeter',
      'The camera watches the boundary after dark, detects a person, follows and zooms in, and alerts an operator.', '摄像头夜间盯住周界，发现人后跟随放大，并通知值守人员。', 'La cámara vigila el límite de noche, detecta a una persona, la sigue y acerca la imagen, y avisa a un operador.'),
    topic(/robotic arm|warehouse robot|handling robot|picking|\bagv\b|\bamr\b|搬运|分拣|仓储机器人|机械臂|brazo rob[oó]tico|robots? de almac[eé]n|surtido de pedidos/i, 'operations', 'wolvy.html#robotics',
      'We look at where robotics and automation can take over repetitive handling work, and build around your process.', '看哪些重复的搬运和分拣可以交给机器人和自动化，再按您的流程做开发。', 'Vemos en qué tareas repetitivas de manejo pueden entrar la robótica y la automatización, y desarrollamos alrededor de su proceso.'),
    topic(/robot|drone|patrol|机器人|无人机|巡逻|dron|rond[ií]n|patrulla/i, 'security', 'honey-badger.html#scene-patrol',
      'Mobile patrols and AI detection help monitor the site and extend coverage beyond fixed cameras.', '移动巡检加 AI 识别，覆盖固定摄像头看不到的地方。', 'Los rondines móviles y la detección con IA vigilan el sitio y amplían la cobertura más allá de las cámaras fijas.'),
    topic(/thermal|temperature|\bfire(?!wall)|overheat|\bheat\b|smoke|热成像|温度|测温|火灾|起火|着火|火情|火警|烟|t[eé]rmic|temperatura|incendio|\bfuego\b|\bhumo\b/i, 'security', 'honey-badger.html#thermal',
      'Thermal imaging monitors temperatures in hazardous-material storage and supports very early warning of fire risks in 3PL warehouses.', '热成像监测危险品库区的温度，支持第三方物流（3PL）仓库对火灾风险的极早期预警。', 'La imagen térmica vigila temperaturas en almacenes de materiales peligrosos y apoya la alerta muy temprana de incendio en bodegas 3PL.'),
    topic(/(employee|staff|worker|workforce).*(analy|behavio|productiv|activity|work)|analytics|productivity|人员分析|员工.{0,6}(分析|工作|行为)|工作情况|工位|在岗|(empleados|personal|trabajadores).{0,18}(an[aá]lisis|conducta|productiv|trabajo)|an[aá]lisis.{0,14}(empleados|personal)|productividad|por estaci[oó]n/i, 'operations', 'wolvy.html#scene-analytics',
      'AI can count work per station, compare it with a benchmark and show it on a dashboard. Tell staff about it before using it.', 'AI 可以按工位统计工作量、和基准对比，并在看板上显示。使用前要告知员工。', 'La IA puede contar el trabajo por estación, compararlo con una referencia y mostrarlo en un tablero. Avise al personal antes de usarlo.'),
    topic(/inventory|\bstock\b|cycle count|check.?out|盘点|库存|出入库|领用|inventario|existencias|conteo c[ií]clico/i, 'operations', 'wolvy.html#scene-inventory',
      'Every item has a record, check-out and check-in update the counts, and you can see who has what.', '每件物品都有记录，领用和归还自动更新数量，随时看得到东西在谁手里。', 'Cada artículo tiene registro, las salidas y devoluciones actualizan las cantidades y se ve quién tiene qué.'),
    topic(/decision|forecast|决策|预测|decisi[oó]n|decisiones|pron[oó]stico|predic/i, 'operations', 'wolvy.html#scene-decision',
      'Signals are compared with your benchmarks, anomalies stand out, and you get a suggestion. The decision stays with you.', '各类数据和您的基准对比，异常会标出来并给出建议，决定权在您手里。', 'Las señales se comparan con sus referencias, las anomalías resaltan y usted recibe una sugerencia. La decisión sigue siendo suya.'),
    topic(/stack|\bracks?\b|\bshel(f|ves|ving)\b|collapse|leaning|堆|货架|坍塌|倒塌|estiba|apilad|estanter|derrumbe|colapso/i, 'operations', 'wolvy.html#stacking-safety',
      'AI vision helps detect improper stacking, leaning loads and potential collapse risks.', 'AI 视觉帮助发现违规堆放、货物倾斜和潜在坍塌风险。', 'La visión artificial ayuda a detectar apilamientos incorrectos, cargas inclinadas y posibles riesgos de derrumbe.'),
    topic(/consult|solution design|assessment|咨询|方案设计|规划方案|consultor|asesor[ií]a|dise[ñn]o de soluci/i, 'operations', 'wolvy.html#consulting',
      'We design tailored solutions based on site needs: requirements analysis, network and systems planning, device integration and ongoing technical support.', '按现场需求做方案：需求分析、网络和系统规划、设备集成、持续技术支持。', 'Diseñamos soluciones a la medida del sitio: análisis de requisitos, planeación de red y sistemas, integración de equipos y soporte técnico continuo.'),
    topic(/dashboard|\bkpi|performance|quickbooks|automat|\behs\b|loss prevention|看板|绩效|报表|自动化|安全生产|损耗|tablero|indicadores|desempe[ñn]o|automatiza|p[eé]rdidas/i, 'operations', 'wolvy.html',
      'Wolvy supports process automation, KPI dashboards, inventory tracking and EHS and loss-prevention work in warehouses and factories.', 'Wolvy 做流程自动化、运营看板、库存追踪，以及仓库和工厂的 EHS 与损耗风控。', 'Wolvy apoya la automatización de procesos, los tableros de KPI, el rastreo de inventario y el trabajo de EHS y prevención de pérdidas en almacenes y fábricas.'),
    topic(/tailgat|who.*(entrance|came in)|visitor log|进出记录|访客|门口有谁|qui[eé]n (entr|lleg|est[aá] en la entrada)|registro de (visitas|entradas)|visitantes/i, 'security', 'honey-badger.html#scene-entrance',
      'The entrance stays in view, each person is detected, arrivals are logged and the footage is ready to review.', '入口持续在画面里，每个人都被识别，到访有记录，录像随时可以回看。', 'La entrada se mantiene a la vista, cada persona se detecta, las llegadas se registran y la grabación queda lista para revisar.'),
    topic(/parked car|car break|loiter|around (the |a )?(car|vehicle)|砸车|车辆周围|停车场.*(靠近|徘徊)|徘徊|(auto|coche|carro|veh[ií]culo) estacionado|merode|alrededor del? (un )?(auto|coche|carro|veh[ií]culo)/i, 'security', 'honey-badger.html#scene-vehicle',
      'When someone approaches a parked vehicle, the camera follows, a person verifies and the visit is recorded.', '有人靠近停放的车辆时，摄像头跟随，值守人员核实，并留下记录。', 'Cuando alguien se acerca a un vehículo estacionado, la cámara lo sigue, una persona verifica y la visita queda grabada.'),
    topic(/access control|\bdoors?\b|\block(s|ing)?\b|card reader|\breaders?\b|\bplates?\b|\blpr\b|vehicle|\bgates?\b|门禁|车牌|道闸|车辆|电锁|control de acceso|puertas?|cerradura|lectoras?|lectores|placas?|veh[ií]culos?|port[oó]n|portones|barrera/i, 'security', 'honey-badger.html#access-control',
      'We integrate controllers, readers, electric locks, exit buttons and license plate recognition, and manage vehicle allowlists and blocklists.', '我们集成控制器、读卡器、电锁、出门按钮和车牌识别，并管理车辆黑白名单。', 'Integramos controladores, lectores, cerraduras eléctricas, botones de salida y reconocimiento de placas, y administramos las listas permitidas y bloqueadas.'),
    topic(/camera|surveillance|monitor|cctv|behavio|detect|监控|摄像|识别|异常|c[aá]maras?|vigilancia|detecci[oó]n|detectar/i, 'security', 'honey-badger.html#ai-monitoring',
      'AI detects people, vehicles and unusual activity to help identify risks in warehouses, traffic lanes, and indoor or outdoor areas.', 'AI 识别人员、车辆和异常活动，帮助发现仓库、车道和室内外区域的风险。', 'La IA detecta personas, vehículos y actividad inusual para identificar riesgos en almacenes, carriles y áreas interiores o exteriores.'),
    topic(/network|wi-?fi|wireless|\bfib(er|re)|cabl|cat ?6|\bswitch|\blan\b|网络|无线|光纤|布线|网线|局域网|\b(la|una|mi|su|de|en) red\b|\bredes\b|inal[aá]mbric|\bfibra|cableado/i, 'it', 'it-infrastructure.html#cabling',
      'We plan LANs, 10G fiber, CAT6 and Wi-Fi so that offices and warehouses stay connected.', '我们规划局域网、万兆光纤、CAT6 和 Wi-Fi，让办公室和仓库都连得稳。', 'Planeamos redes LAN, fibra 10G, CAT6 y Wi-Fi para que oficinas y almacenes sigan conectados.'),
    topic(/it support|help ?desk|\bservers?\b|运维|IT ?支持|服务器|soporte|mesa de ayuda|servidor(es)?/i, 'it', 'it-infrastructure.html#it-support',
      'We provide day-to-day IT support alongside the infrastructure we build.', '基础设施之外，我们也提供日常 IT 支持。', 'Además de la infraestructura que construimos, damos soporte de TI en el día a día.'),
    topic(/\bai\b|custom(?!er)|develop|integrat|二次开发|定制|对接|集成|人工智能|\bia\b|desarrollo|a la medida|personaliza|integraci[oó]n|integrar|inteligencia artificial/i, null, 'ai-solutions.html',
      'We combine AI analysis, security robots, AI vision and systems integration, and develop around the way your site works.', '我们把 AI 分析、安防机器人、AI 视觉和系统集成结合起来，按您的现场做二次开发。', 'Combinamos análisis con IA, robots de seguridad, visión artificial e integración de sistemas, y desarrollamos según la forma en que trabaja su sitio.'),
    // what the company does: the company's own words from the first screen of Home. Last, so that every question about one subject is answered first
    topic(/what (exactly )?do(es)? (you|mellivora( tek)?|(your|the|this) company)( do| offer)?[\s?.!]*$|what( is| are|[’']s) (you|mellivora( tek)?|(your|the|this) company)( about)?[\s?.!]*$|who (are you|is mellivora( tek)?)[\s?.!]*$|about (you|mellivora|(your|the|this) company)\b|what (services|solutions|products)\b|(你们|贵司|贵公司|公司|mellivora)[^。，？！]{0,8}(做什么|做啥|干什么|干嘛|干啥|什么公司|是谁)|介绍[^。，？！]{0,6}(公司|你们|贵司|自己|mellivora)|(什么|哪些)(服务|业务|产品|解决方案)|业务(是什么|有哪些|范围)|qu[eé] (hacen?|ofrecen?)( ustedes| mellivora( tek)?| (la|su|esta) empresa)?[\s?.!]*$|qu[eé] es (mellivora|(la|su|esta) empresa)|qui[eé]n(es)? (son|es)( ustedes| mellivora( tek)?)?[\s?.!]*$|a qu[eé] se dedican?|(sobre|acerca de) (ustedes|mellivora|(la|su|esta) empresa)\b|qu[eé] (servicios|soluciones|productos)\b/i, null, 'solutions.html',
      'Mellivora Tek integrates smart security, smart operations, and enterprise IT infrastructure into one powerful platform. Combining advanced AI, computer vision, robotics, and automation with proven industry expertise, we empower businesses to operate safer, smarter, and more efficiently.', 'Mellivora Tek 将智能安防、智能运营与企业级 IT 基础设施整合为一个强大的平台。我们把先进的 AI、计算机视觉、机器人和自动化技术与成熟的行业经验相结合，助力企业更安全、更智能、更高效地运营。', 'Mellivora Tek integra seguridad inteligente, operaciones inteligentes e infraestructura de TI empresarial en una sola y potente plataforma. Combinamos IA avanzada, visión artificial, robótica y automatización con experiencia comprobada en el sector para que las empresas operen con más seguridad, inteligencia y eficiencia.'),
  ];
  // the first screen promises lower costs: how, says the sentence about Wolvy. Who wants "the cost" lower means the price. A test compares both answers with the page
  const SAVING = topic(/\b((?!lower[- ]cost\b)lower(s|ing)?|reduc(e|es|ing|tion)|cut(s|ting(?![- ]edge))?|sav(e|es|ings?))\b(?![^.,;?!]{0,20}\bthe cost\b)[^.,;?!]{0,20}\b(costs?|expenses|money)\b|\bcosts?[- ](sav|reduc|cut)|(降低|减少|节省|节约|压缩|控制)[^。，？！]{0,6}(成本|开支|开销)|(节省|节约)[^。，？！]{0,6}费用|成本[^。，？！]{0,6}(降|省|控|更低)|省(点|些|不少)?钱|降本|\b(menores|reduc|reduzc|ahorr|disminu|recort|abarat|baj(ar|an|amos|ando|en)\b)[a-záéíóú]*(?![^.,;?!]{0,20}\bel cost[oe]\b)[^.,;?!]{0,20}\b(cost[oe]s?|gastos|dinero)\b|\bcost[oe]s (m[aá]s bajos|menores|reducidos)/i, 'operations', 'wolvy.html',
    'Combining automation, process optimization and systems integration to reduce costs and improve efficiency across warehouses, factories and offices.', '结合自动化、流程优化与系统集成，帮助仓库、工厂和办公室降低成本、提升效率。', 'Automatización, mejora de procesos e integración de sistemas para reducir costos y ganar eficiencia en almacenes, fábricas y oficinas.');
  const T = {
    hello: L('Hi, I’m the Mellivora assistant. Ask me about our solutions, or let me put together a quote request for your site.', '您好，我是 Mellivora 的助手。可以问我方案内容，也可以让我帮您整理一份询价单。', 'Hola, soy el asistente de Mellivora. Pregúnteme por nuestras soluciones o permítame preparar una solicitud de cotización para sus instalaciones.'),
    askLines: L('Which areas do you need? Pick one or more, then tap Done.', '需要哪几块？可多选，选完点“好了”。', '¿Qué áreas necesita? Elija una o varias y toque Listo.'),
    askIndustry: L('What kind of site is it?', '是什么类型的场地？', '¿Qué tipo de sitio es?'),
    askSize: L('About how big is the site?', '场地大概多大？', '¿Qué tamaño tiene aproximadamente?'),
    askCameras: L('Roughly how many cameras do you need?', '大概需要几个摄像头？', '¿Cuántas cámaras necesita, más o menos?'),
    askDoors: L('How many doors need access control?', '几个门需要门禁？', '¿Cuántas puertas necesitan control de acceso?'),
    askGates: L('How many vehicle entrances?', '车辆出入口有几个？', '¿Cuántas entradas de vehículos hay?'),
    askUsers: L('How many people will use the network?', '大概多少人用网络？', '¿Cuántas personas usarán la red?'),
    askSec: L('Anything else for security? Pick any, then tap Done.', '安防还要哪些？可多选，选完点“好了”。', '¿Algo más de seguridad? Elija lo que quiera y toque Listo.'),
    askOps: L('What should operations cover? Pick any, then tap Done.', '运营方面需要什么？可多选，选完点“好了”。', '¿Qué debe cubrir la parte de operaciones? Elija y toque Listo.'),
    askIt: L('What do you need for IT? Pick any, then tap Done.', 'IT 方面需要什么？可多选，选完点“好了”。', '¿Qué necesita de TI? Elija y toque Listo.'),
    done: L('Done', '好了', 'Listo'), skip: L('Not sure', '不确定', 'No lo sé'),
    quote: L('Request a quote', '我要询价', 'Pedir cotización'), contact: L('Talk to a person', '找真人', 'Hablar con una persona'), again: L('Start over', '重新开始', 'Empezar de nuevo'),
    priced: L('Here is an estimate based on what you told me.', '按您说的情况，估价如下。', 'Este es un estimado según lo que me indicó.'),
    unpriced: L('Here is your quote request. Pricing is prepared for each site, so our sales team will confirm it with you.', '这是您的询价单。价格按现场情况报，由销售和您确认。', 'Esta es su solicitud de cotización. Cada cotización se prepara según sus instalaciones, así que ventas la confirmará con usted.'),
    sample: L('SAMPLE DATA: made-up numbers for testing. Not a quote.', '示范数据：测试用的假价格，不是报价。', 'DATOS DE EJEMPLO: cifras inventadas para pruebas. No es una cotización.'),
    contactText: L(`Phone ${CONTACT.phone}\n${CONTACT.address}`, `电话 ${CONTACT.phone.replace('ext.', '分机')}\n${CONTACT.address}`, `Teléfono ${CONTACT.phone}\n${CONTACT.address}`),
    priceNoData: L('Pricing depends on the site, so I don’t quote a number here. Answer a few questions and I’ll prepare the request for our sales team.', '价格要看现场情况，这里不直接报价。回答几个问题，我帮您整理好交给销售。', 'El precio depende del sitio, así que aquí no doy cifras. Responda unas preguntas y preparo la solicitud para ventas.'),
    priceData: L('A few questions and I’ll work out a rough range.', '问您几个问题，给您一个大概区间。', 'Unas preguntas y calculo un rango aproximado.'),
    unknown: L('I can answer about security, operations, IT and AI features, or prepare a quote request.', '我可以回答安防、运营、IT、AI 功能方面的问题，或帮您整理询价单。', 'Puedo responder sobre seguridad, operaciones, TI y funciones de IA, o preparar una solicitud de cotización.'),
    unknownAgain: L('I’d better hand this to a person.', '这个还是让真人回答比较好。', 'Mejor que esto lo conteste una persona.'),
    more: L('See the page', '看相关页面', 'Ver la página'),
  };
  // the window itself speaks the language of the page it is on
  const UI = {
    launch: L('Ask Mellivora', '咨询 Mellivora', 'Pregunte a Mellivora'), title: L('Mellivora Assistant', 'Mellivora 助手', 'Asistente Mellivora'),
    sub: L('Automated · questions and quote requests', '自动回复 · 问题与询价', 'Automático · preguntas y cotizaciones'),
    reset: L('Start over', '重新开始', 'Empezar de nuevo'), close: L('Close', '关闭', 'Cerrar'), label: L('Mellivora assistant', 'Mellivora 助手', 'Asistente Mellivora'),
    placeholder: L('Type a question', '输入问题', 'Escriba su pregunta'), message: L('Your message', '您的消息', 'Su mensaje'), send: L('Send', '发送', 'Enviar'),
    who: L('ASSISTANT', '助手', 'ASISTENTE'),
  };

  const pageLang = () => (typeof window !== 'undefined' && window.MV && window.MV.lang) || 'en';
  const fresh = () => ({ lang: pageLang(), step: null, lines: [], industry: null, size: null, qty: {}, needs: {}, asked: {}, misses: 0 });
  const prices = () => (typeof window !== 'undefined' && window.MELLIVORA_PRICES) || null;

  /* the language of what was typed; text that could be any of them keeps the current one */
  function heard(text, current) {
    if (/[㐀-鿿]/.test(text)) return 'zh';
    if (/[¿¡ñ]|[a-z][áéíóú]|[áéíóú][a-z]|\b(hola|buen[oa]s|gracias|precio|cu[aá]nt[oa]s?|cotiza\w*|necesito|quiero|quisiera|tienen|ustedes|hacen|puedo|pueden|para|con|una?|los|las|del|bodega|seguridad|escuela|oficina)\b/i.test(text)) return 'es';
    if (/\b(the|you|your|do|does|can|how|what|where|is|are|price|cost|quote|need|want|hello|hi|hey|thanks?|please|we|our|with|for|and|my)\b/i.test(text)) return 'en';
    return current;
  }

  /* ---- reading free text ---- */
  const WORDS = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
  const ZH_NUMERAL = '[一二两三四五六七八九]?十[一二三四五六七八九]?|[一二两三四五六七八九]';
  function numeral(w) {   // 24, 十二, 二十四, dos
    w = w.toLowerCase();
    if (WORDS[w]) return WORDS[w];
    if (/十/.test(w)) { const [a, b] = w.split('十'); return (a ? WORDS[a] : 1) * 10 + (b ? WORDS[b] : 0); }
    return parseInt(w.replace(/,/g, ''), 10);
  }
  // a numeral inside a longer word is not a count: 统一门禁, 几十个, 一百二十个, 第二个 (no lookbehind: older iPhones lack it)
  function number(text, unit) {
    const m = text.match(new RegExp(`(?:^|[^统唯同第几百千万一二两三四五六七八九十])(\\d[\\d,]*|[一二两三四五六七八九]?十[一二三四五六七八九]?|[一二两三四五六七八九]|\\b(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\\b)\\s*(?:个|台|道|名|位)?\\s*(?:${unit})`, 'i'));
    if (!m) return null;
    return numeral(m[1]);
  }
  function read(s, text) {
    const got = [];
    for (const [key, unit] of [['cameras', 'cameras?|cams?|摄像头|监控点|摄像机|c[aá]maras?'], ['doors', 'doors?|门禁|扇门|门(?![店面])|puertas?'], ['gates', 'gates?|entrances?|出入口|道闸|车道|entradas?|portones|port[oó]n'], ['users', 'users?|people|employees?|staff|seats?|人(?![民脸像])|员工|usuarios?|personas?|empleados?']]) {
      const n = number(text, unit);
      if (n !== null) { s.qty[key] = n; got.push(key); }
    }
    for (const [key, v] of Object.entries(INDUSTRY)) if (v.re.test(text)) { s.industry = key; got.push('industry'); break; }
    const ft = text.match(/(\d[\d,]*(?:\.\d+)?)\s*(k|万)?\s*(sq\.? ?ft|square feet|sf\b|pies cuadrados|pies²|ft²|平方英尺|平方英呎)/i),
          // 平方英尺 is square feet (ft above); 万 is ten thousand (2万平米); a bare 平 is common (300平) but not 平台 / 平安 / 平均 / 平行 / 平面 / 平时 / 平稳 / 平板 / 平衡
          m2 = text.match(/(\d[\d,]*(?:\.\d+)?)\s*(万)?\s*(平米|平方米|平方(?!英)|平(?![台安均行面时稳方板衡])|m2|m²|㎡|metros cuadrados)/i);
    let area = null;
    if (ft) area = parseFloat(ft[1].replace(/,/g, '')) * (ft[2] ? (ft[2] === '万' ? 10000 : 1000) : 1);
    else if (m2) area = parseFloat(m2[1].replace(/,/g, '')) * (m2[2] ? 10000 : 1) * (s.lang === 'zh' ? 10 : 10.76);  // the zh bands are 1,000 / 5,000 / 15,000 平米: compare with those
    if (area !== null) { s.size = area < 10000 ? 's' : area <= 50000 ? 'm' : area <= 150000 ? 'l' : 'xl'; got.push('size'); }
    const lineRe = {
      security: /secur|camera|access control|alarm|surveillance|honey|安防|监控|门禁|报警|seguridad|c[aá]mara|control de acceso|alarma|vigilancia/i,
      operations: /operation|wolvy|inventory|stacking|dashboard|automation|运营|库存|看板|自动化|operaci[oó]n|operaciones|inventario|estiba|tablero|automatiza/i,
      it: /network|wi-?fi|cabling|server|firewall|网络|布线|机房|无线|\b(la|una|mi|su|de|en) red\b|\bredes\b|cableado|servidor|cortafuegos|fibra/i,
    };
    // "IT" (or "TI" in Spanish) only counts in capitals, so the pronoun does not
    for (const [key, re] of Object.entries(lineRe)) if ((re.test(text) || (key === 'it' && /\b(IT|TI)\b/.test(text))) && !s.lines.includes(key)) { s.lines.push(key); got.push('lines'); }
    for (const line of Object.keys(NEEDS)) for (const [key, [, re]] of Object.entries(NEEDS[line])) if (re.test(text)) { s.needs[key] = true; got.push(key); }
    return got;
  }

  /* ---- the quote conversation ---- */
  const chip = (s, label, value) => ({ label: typeof label === 'string' ? label : label[s.lang], value });
  function question(s) {
    const say = key => T[key][s.lang];
    const pick = (step, options, text) => { s.step = step; return { text, chips: [...options, chip(s, T.done, 'done')] }; };
    const one = (step, options, text) => { s.step = step; return { text, chips: options }; };
    if (!s.asked.lines) return pick('lines', Object.entries(LINES).map(([k, v]) => ({ ...chip(s, v.label, 'line:' + k), on: s.lines.includes(k) })), say('askLines'));
    if (!s.industry && !s.asked.industry) return one('industry', [...Object.entries(INDUSTRY).map(([k, v]) => chip(s, v.label, 'industry:' + k)), chip(s, T.skip, 'skip')], say('askIndustry'));
    if (!s.size && !s.asked.size) return one('size', [...Object.entries(SIZE).map(([k, v]) => chip(s, v, 'size:' + k)), chip(s, T.skip, 'skip')], say('askSize'));
    const count = (step, values, key) => one(step, [...values.map(n => chip(s, String(n), 'qty:' + n)), chip(s, T.skip, 'skip')], say(key));
    const needs = (line, step, key) => pick(step, Object.entries(NEEDS[line]).map(([k, [label]]) => ({ ...chip(s, label, 'need:' + k), on: !!s.needs[k] })), say(key));
    if (s.lines.includes('security')) {
      if (s.qty.cameras === undefined && !s.asked.cameras) return count('cameras', [8, 16, 32, 64], 'askCameras');
      if (s.qty.doors === undefined && !s.asked.doors) return count('doors', [0, 2, 4, 8], 'askDoors');
      if (s.qty.gates === undefined && !s.asked.gates) return count('gates', [0, 1, 2, 4], 'askGates');
      if (!s.asked.sec) return needs('security', 'sec', 'askSec');
    }
    if (s.lines.includes('operations') && !s.asked.ops) return needs('operations', 'ops', 'askOps');
    if (s.lines.includes('it')) {
      if (s.qty.users === undefined && !s.asked.users) return count('users', [10, 25, 50, 100], 'askUsers');
      if (!s.asked.it) return needs('it', 'it', 'askIt');
    }
    s.step = null;
    const est = estimate(s);
    return { text: say(est ? 'priced' : 'unpriced'), card: true, chips: [chip(s, T.contact, 'contact'), chip(s, T.again, 'reset')] };
  }

  function estimate(s) {
    const p = prices();
    if (!p || !s.lines.length) return null;
    const has = { securityBase: s.lines.includes('security'), opsBase: s.lines.includes('operations'), itBase: s.lines.includes('it') };
    const rows = [];
    let once = [0, 0], month = [0, 0];
    for (const [key, item] of Object.entries(p.items)) {
      if (!s.lines.includes(item.line)) continue;
      const qty = item.per ? (s.qty[item.per] || 0) : 1;
      const wanted = has[key] || (item.per === 'cameras' || item.per === 'doors' || item.per === 'gates' ? qty > 0 : s.needs[key]);
      if (!wanted || !qty) continue;
      const o = (item.once || [0, 0]).map(v => v * qty), m = (item.month || [0, 0]).map(v => v * qty);
      once = [once[0] + o[0], once[1] + o[1]]; month = [month[0] + m[0], month[1] + m[1]];
      rows.push({ name: item[s.lang] || item.en, qty: item.per ? qty : null, once: o, month: m });
    }
    return { rows, once, month, sample: !!p.sample };
  }
  const money = v => '$' + v.toLocaleString('en-US');
  const range = r => (r[1] ? `${money(r[0])}–${money(r[1])}` : '');

  const colon = lang => (lang === 'zh' ? '：' : ': '), comma = lang => (lang === 'zh' ? '、' : ', ');  // a Chinese list reads 甲、乙; a label 业务：安防
  function facts(s) {
    const w = (en, zh, es) => L(en, zh, es)[s.lang];
    const out = [];
    out.push([w('Areas', '业务', 'Áreas'), s.lines.map(k => LINES[k].label[s.lang]).join(comma(s.lang)) || '—']);
    out.push([w('Site', '场地', 'Sitio'), s.industry ? INDUSTRY[s.industry].label[s.lang] : w('Not sure', '未定', 'Por definir')]);
    out.push([w('Size', '面积', 'Tamaño'), s.size ? SIZE[s.size][s.lang] : w('Not sure', '未定', 'Por definir')]);
    const names = { cameras: L('Cameras', '摄像头', 'Cámaras'), doors: L('Access doors', '门禁', 'Puertas con acceso'), gates: L('Vehicle entrances', '车辆出入口', 'Entradas de vehículos'), users: L('Network users', '用网人数', 'Usuarios de la red') };
    for (const [k, label] of Object.entries(names)) if (s.qty[k] !== undefined) out.push([label[s.lang], String(s.qty[k])]);
    for (const line of s.lines) {
      const wanted = Object.entries(NEEDS[line]).filter(([k]) => s.needs[k]).map(([, [label]]) => label[s.lang]);
      if (wanted.length) out.push([LINES[line].name, wanted.join(comma(s.lang))]);
    }
    return out;
  }
  function summary(s, contact = {}) {
    const w = (en, zh, es) => L(en, zh, es)[s.lang];
    const lines = [w('Website quote request', '网站询价单', 'Solicitud de cotización desde el sitio web'), ''];
    for (const [k, v] of facts(s)) lines.push(`${k}${colon(s.lang)}${v}`);
    const est = estimate(s);
    if (est) lines.push('', `${w('Estimate (one-time)', '估价（一次性）', 'Estimado (único)')}${colon(s.lang)}${range(est.once) || money(0)}`, `${w('Monthly', '每月', 'Mensual')}${colon(s.lang)}${range(est.month) || money(0)}`, est.sample ? T.sample[s.lang] : '');
    const who = [[w('Name', '姓名', 'Nombre'), contact.name], [w('Company', '公司', 'Empresa'), contact.company], [w('Phone or email', '电话或邮箱', 'Teléfono o correo'), contact.reach]].filter(([, v]) => v);
    if (who.length) lines.push('', ...who.map(([k, v]) => `${k}${colon(s.lang)}${v}`));
    return lines.join('\n').trim();
  }

  const CONTACT_RE = /\bhuman\b|real person\b|talk to|speak (to|with)|\bsales\b|\bphone\b|e-?mail|your (address|number)|where are you|\bcontact\b|call (me|us|you)|真人|人工客服|转人工|电话|邮箱|地址|联系|\bhumano\b|persona real|hablar con|\bventas\b|tel[eé]fono|correo|su direcci[oó]n|d[oó]nde est[aá]n|\bcontacto\b|ll[aá]men|asesor humano/i;
  const PRICE_RE = /price|pricing|\bcosts?\b|\bquot(e|ation)|estimate|how much|budget|\brates?\b|报价|价格|多少钱|费用|询价|预算|precio|cu[aá]nto (cuesta|vale|sale|es|ser[ií]a|cobran)|cotiza|cotizaci[oó]n|presupuesto|\bcostos?\b|tarifa/i;
  const SKIP_RE = /not sure|skip|don.?t know|不确定|不知道|跳过|没有|^no$|^done$|好了|no (estoy )?segur[oa]|no (lo )?s[eé]\b|omitir|ninguno|^listo$/i;

  /* one turn of conversation: input is { text } typed by the visitor or { value } from a button */
  function reply(s, input) {
    if (input.value !== undefined) {
      const [kind, key] = input.value.split(':');
      if (kind === 'reset') { const lang = s.lang; Object.assign(s, fresh(), { lang }); return { text: T.hello[lang], chips: starters(s) }; }
      if (kind === 'contact') return contactCard(s);
      if (kind === 'quote') return begin(s, key);
      if (kind === 'topic') return topicCard(s, { line: key, link: LINES[key].page, text: LINES[key].overview });
      if (kind === 'line') { s.lines = s.lines.includes(key) ? s.lines.filter(k => k !== key) : [...s.lines, key]; return { silent: true }; }
      if (kind === 'need') { s.needs[key] = !s.needs[key]; return { silent: true }; }
      if (kind === 'industry') s.industry = key;
      if (kind === 'size') s.size = key;
      if (kind === 'qty') s.qty[s.step] = Number(key);
      if (kind === 'done' && s.step === 'lines' && !s.lines.length) return question(s);
      if (s.step) s.asked[s.step] = true;
      return question(s);
    }
    const text = input.text.trim();
    s.lang = heard(text, s.lang);
    // "lower costs" is not a question about a price, but the rest of the sentence may be one
    const saving = SAVING.re.test(text), price = PRICE_RE.test(saving ? text.replace(SAVING.re, '') : text);
    if (CONTACT_RE.test(text) && !price) { s.misses = 0; return contactCard(s); }
    if (price) { read(s, text); s.misses = 0; return begin(s); }
    if (s.step) {  // answering a question in words
      const bare = text.match(new RegExp(`^\\s*(\\d{1,4}|${ZH_NUMERAL})\\s*(?:个|台|道|名|位)?\\s*$`));
      if (bare && ['cameras', 'doors', 'gates', 'users'].includes(s.step)) { s.qty[s.step] = numeral(bare[1]); s.asked[s.step] = true; s.misses = 0; return question(s); }
      const got = read(s, text);
      if (got.length || SKIP_RE.test(text)) { s.asked[s.step] = true; s.misses = 0; return question(s); }
    }
    const topic = saving ? SAVING : TOPICS.find(t => t.re.test(text));
    if (topic) { s.misses = 0; return topicCard(s, topic); }
    if (/^(hi|hello|hey|hola|buen[oa]s)\b/i.test(text) || /^(你好|您好|在吗)/.test(text)) return { text: T.hello[s.lang], chips: starters(s) };
    if (/industr|行业|客户|sectores|clientes/i.test(text)) return { text: Object.values(INDUSTRY).map(v => v.label[s.lang]).join(s.lang === 'zh' ? '、' : ', '), chips: starters(s) };
    s.misses += 1;
    if (s.misses >= 2) { s.misses = 0; const card = contactCard(s); card.text = T.unknownAgain[s.lang] + '\n' + card.text; return card; }
    return { text: T.unknown[s.lang], chips: starters(s) };
  }
  function begin(s, line) {
    if (line && LINES[line] && !s.lines.includes(line)) s.lines.push(line);
    // a line named up front does not need asking again
    if (s.lines.length) s.asked.lines = true;
    const next = question(s);
    next.text = (prices() ? T.priceData : T.priceNoData)[s.lang] + '\n\n' + next.text;
    return next;
  }
  function contactCard(s) { return { text: T.contactText[s.lang], mail: true, chips: [chip(s, T.quote, 'quote'), chip(s, T.again, 'reset')] }; }
  function topicCard(s, topic) {
    if (topic.line && !s.lines.includes(topic.line)) s.lines.push(topic.line);
    return { text: topic.text[s.lang], link: { href: topic.link, label: T.more[s.lang] }, chips: [chip(s, T.quote, 'quote'), chip(s, T.contact, 'contact')] };
  }
  function starters(s) {
    return [chip(s, T.quote, 'quote'), chip(s, LINES.security.label, 'topic:security'), chip(s, LINES.operations.label, 'topic:operations'), chip(s, LINES.it.label, 'topic:it'), chip(s, T.contact, 'contact')];
  }

  const Engine = { fresh, reply, starters, estimate, summary, facts, range, T, CONTACT, LINES };
  if (typeof module !== 'undefined' && module.exports) { module.exports = Engine; }
  if (typeof document === 'undefined') return;

  /* ---- interface ---- */
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const here = pageLang();
  const KEY = 'mellivora-chat' + (here === 'en' ? '' : '-' + here);          // each language keeps its own conversation
  let state = fresh(), history = [];
  try { const saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved) { state = saved.state; history = saved.history; } } catch (e) { /* private mode */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ state, history: history.slice(-30) })); } catch (e) { /* ignore */ } };

  const launcher = el('button', 'as-launch'); launcher.type = 'button'; launcher.setAttribute('aria-haspopup', 'dialog'); launcher.setAttribute('aria-label', UI.launch[here]);
  launcher.append(el('i'), el('span', '', UI.launch[here]));
  const panel = el('section', 'as-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', UI.label[here]); panel.hidden = true;
  panel.innerHTML = `<header><i></i><div><h2>${UI.title[here]}</h2><small>${UI.sub[here]}</small></div>` +
    `<button type="button" class="as-reset" title="${UI.reset[here]}" aria-label="${UI.reset[here]}">↺</button><button type="button" class="as-close" title="${UI.close[here]}" aria-label="${UI.close[here]}">×</button></header>` +
    `<div class="as-log" aria-live="polite"></div><form><input type="text" maxlength="500" placeholder="${UI.placeholder[here]}" aria-label="${UI.message[here]}"><button type="submit">${UI.send[here]}</button></form>`;
  document.body.append(launcher, panel);
  const log = panel.querySelector('.as-log'), input = panel.querySelector('input');

  function card() {
    const box = el('div', 'as-card');
    const w = (en, zh, es) => L(en, zh, es)[state.lang];
    const est = estimate(state);
    if (est && est.sample) box.append(el('p', 'as-sample', T.sample[state.lang]));
    const dl = el('dl');
    for (const [k, v] of facts(state)) dl.append(el('dt', '', k), el('dd', '', v));
    box.append(dl);
    if (est) {
      const table = el('ul', 'as-rows');
      for (const r of est.rows) {
        const li = el('li');
        li.append(el('span', '', r.name + (r.qty ? ` × ${r.qty}` : '')), el('b', '', [range(r.once), r.month[1] ? range(r.month) + w('/mo', '/月', '/mes') : ''].filter(Boolean).join(' + ')));
        table.append(li);
      }
      const total = el('div', 'as-total');
      total.append(el('span', '', w('One-time', '一次性', 'Pago único')), el('strong', '', range(est.once) || '$0'), el('span', '', w('Monthly', '每月', 'Mensual')), el('strong', '', range(est.month) || '$0'));
      box.append(table, total);
    }
    const fields = el('div', 'as-fields'), contact = {};
    for (const [key, label] of [['name', w('Name', '姓名', 'Nombre')], ['company', w('Company', '公司', 'Empresa')], ['reach', w('Phone or email', '电话或邮箱', 'Teléfono o correo')]]) {
      const f = el('input'); f.type = 'text'; f.placeholder = label; f.setAttribute('aria-label', label); f.maxLength = 120;
      f.addEventListener('input', () => { contact[key] = f.value; mail.href = href(); });
      fields.append(f);
    }
    const subject = w('Website quote request', '网站询价单', 'Solicitud de cotización');
    const href = () => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary(state, contact))}`;
    const mail = el('a', 'as-send', w('Email to sales', '用邮件发给销售', 'Enviar a ventas')); mail.href = href();
    const copy = el('button', 'as-copy', w('Copy', '复制', 'Copiar')); copy.type = 'button';
    copy.addEventListener('click', () => navigator.clipboard.writeText(summary(state, contact)).then(() => { copy.textContent = w('Copied', '已复制', 'Copiado'); }, () => { copy.textContent = w('Could not copy', '复制失败', 'No se pudo copiar'); }));
    const row = el('div', 'as-actions'); row.append(mail, copy);
    box.append(fields, row, el('p', 'as-note', w('Sending opens your own email app. This site stores nothing.', '发送会打开您自己的邮件应用，网站不保存任何内容。', 'Al enviar se abre su propia aplicación de correo. Este sitio no guarda nada.')));
    return box;
  }

  function bubble(entry, latest) {
    if (entry.who === 'you') { log.append(el('p', 'as-you', entry.text)); return; }
    const turn = el('div', 'as-bot');
    turn.append(el('span', 'as-who', UI.who[here]), el('p', 'as-text', entry.text));
    if (entry.link) { const a = el('a', 'as-link', entry.link.label + ' →'); a.href = entry.link.href; a.addEventListener('click', () => { if (innerWidth < 700) show(false); }); turn.append(a); }
    if (entry.mail) { const a = el('a', 'as-link', CONTACT.email); a.href = 'mailto:' + CONTACT.email; turn.append(a); }
    if (entry.card && latest) turn.append(card());
    if (entry.chips && latest) {
      const row = el('div', 'as-chips');
      for (const c of entry.chips) {
        const b = el('button', c.on ? 'on' : '', c.label); b.type = 'button';
        if (c.on !== undefined) b.setAttribute('aria-pressed', !!c.on);
        b.addEventListener('click', () => {
          const out = reply(state, { value: c.value });
          if (out.silent) { c.on = !c.on; b.classList.toggle('on', c.on); b.setAttribute('aria-pressed', c.on); save(); return; }
          const chosen = entry.chips.filter(x => x.on).map(x => x.label);
          history.push({ who: 'you', text: c.value === 'done' && chosen.length ? chosen.join(comma(state.lang)) : c.label });
          answer(out);
        });
        row.append(b);
      }
      turn.append(row);
    }
    log.append(turn);
  }
  function paint() {
    log.textContent = '';
    const last = history.map(h => h.who).lastIndexOf('bot');
    history.forEach((h, i) => bubble(h, i === last && i === history.length - 1));
    const newest = log.lastElementChild;
    if (newest) log.scrollTop = newest.offsetTop - (newest.offsetHeight > log.clientHeight ? 12 : log.clientHeight - newest.offsetHeight - 12);
  }
  function answer(out) {
    save(); paint();
    const typing = el('div', 'as-typing'); typing.append(el('i'), el('i'), el('i')); log.append(typing); log.scrollTop = log.scrollHeight;
    history.push({ who: 'bot', ...out });
    setTimeout(() => { save(); paint(); }, 420);
  }
  function show(open) {
    // opened from the phone menu: close the menu first, or it stays open under the window
    const menu = open && document.querySelector('.bar.open .burger');
    if (menu) menu.click();
    panel.hidden = !open; launcher.hidden = open;
    document.body.classList.toggle('as-open', open);
    if (open) { paint(); if (innerWidth > 700) input.focus(); } else launcher.focus({ preventScroll: true });
  }
  function greet() { if (!history.length) history.push({ who: 'bot', text: T.hello[state.lang], chips: starters(state) }); }

  launcher.addEventListener('click', () => { greet(); show(true); });
  panel.querySelector('.as-close').addEventListener('click', () => show(false));
  panel.querySelector('.as-reset').addEventListener('click', () => { state = fresh(); history = []; greet(); save(); paint(); });
  // Esc closes it wherever the focus is (on phones the input is not focused when it opens)
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) show(false); });
  panel.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    history.push({ who: 'you', text });
    answer(reply(state, { text }));
  });
  // "Request a quote" buttons around the site open the window with that line preselected
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-assist]');
    if (!b) return;
    const line = { 'honey-badger': 'security', wolvy: 'operations', 'it-infrastructure': 'it' }[b.dataset.assist];
    greet();
    show(true);
    history.push({ who: 'you', text: line ? `${T.quote[state.lang]}${colon(state.lang)}${LINES[line].name}` : T.quote[state.lang] });
    answer(reply(state, { value: line ? 'quote:' + line : 'quote' }));
  });
})();
