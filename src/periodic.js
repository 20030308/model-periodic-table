/**
 * Periodic-table model picker, adapted from model-periodic-table for the
 * Obsidian Prism fork. Only the runtime wrapper and reasoning control wiring
 * differ from the original picker; the periodic-table catalogue UI is reused.
 */

const ID = 'model-periodic-table';
const NS = 'model-pt';
const SEAT = 'conversation.input.model';
const COLUMNS = 9;
/** Grid columns = floor((popover width - padding) / CELL_MIN_WIDTH), clamped to ≥ 4. */
const CELL_MIN_WIDTH = 60;
/** Compact window budget: the popover never grows past these, it scrolls inside instead. */
const POP_MAX_WIDTH = 560;
const POP_MIN_WIDTH = 300;
const POP_MAX_HEIGHT = 420;
/** Minimum gap between the popover and any window edge. */
const POP_MARGIN = 16;
/** Hue per provider group, assigned in catalog order. */
const HUES = [212, 268, 150, 32, 190, 348, 100, 290, 178, 240, 60, 20, 320, 130, 200, 80];

const DICT = {
  zh: {
    'trigger.fallback': '请选择模型',
    'trigger.loading': '正在加载模型…',
    'trigger.aria': '选择模型，当前 {model}',
    'trigger.ariaEffort': '选择模型，当前 {model}，推理等级 {effort}',
    'menu.aria': '模型周期表',
    'table.favorites': '常用模型',
    'table.serial': '原子序数 {n}',
    'table.count': '{n} Elements',
    'table.noDescription': '这个模型暂无说明。',
    'table.empty': '暂无可用模型',
    'table.loading': '正在刷新模型列表…',
    'table.groupModels': '{n} 个模型',
    'search.placeholder': '搜索模型名称、符号或序数…',
    'search.clear': '清除搜索',
    'search.empty': '没有匹配的模型。',
    'panel.usage': '用途',
    'panel.effort': '选择推理深度 (Effort)',
    'panel.ratio': '倍率',
    'ratio.title': '计费倍率 ×{value}',
    'ratio.estimated': '参考倍率 ≈×{value}（同模型中转其他提供方或按公开价格折算，仅供参考）',
    'panel.current': '当前使用',
    'panel.use': '使用此模型',
    'panel.close': '关闭面板',
    'panel.hint': '点击推理深度即可切换到该模型',
    'effort.providerDefault': '默认',
    'effort.desc.off': '不思考，直接回答',
    'effort.desc.minimal': '最少思考，极速响应',
    'effort.desc.xhigh': '超深思考，攻坚复杂难题',
    'effort.desc.low': '快速响应，轻量即时问答',
    'effort.desc.medium': '平衡延迟与推理质量',
    'effort.desc.high': '更深思考，适合复杂任务',
    'effort.desc.extra': '最大推理预算，攻克难题',
    'effort.desc.fast': '快速响应，适合日常问答',
    'effort.desc.deep': '深度推理，适合复杂任务',
    'effort.desc.standard': '模型的标准推理档位',
    'status.selecting': '正在切换…',
    'error.action': '模型操作失败：{message}',
    'error.sessionInUse': '当前会话已被占用，可能是其他正在运行的 DSH 导致的（如其他 dsh web、桌面端），请退出其他正在运行的 DSH 后重试。',
    'warning.groupLoad': '{name} 加载失败：{message}',
    'effort.sliderAria': '推理深度滑轨',
    'effort.hint': '拖动滑轨或用方向键调节，松手后生效',
    'effort.preview': '预览',
    'vial.title': '上下文洞察',
    'vial.aria': '上下文洞察，已用 {percent}%',
    'vial.ariaTokens': '上下文洞察，累计用量 {total}',
    'vial.used': '上下文已用',
    'vial.waiting': '等待提供方上报上下文容量…',
    'vial.composition': '上下文构成',
    'vial.system': '系统提示',
    'vial.tools': '工具',
    'vial.messages': '对话',
    'vial.tokensTitle': '累计 Token 用量',
    'vial.input': '输入',
    'vial.cacheRead': '缓存读取',
    'vial.cacheWrite': '缓存写入',
    'vial.output': '输出',
    'vial.summary': '总用量 {total} · 缓存命中 {percent}%',
    'vial.summaryNoCache': '总用量 {total}',
    'vial.level.calm': '充裕',
    'vial.level.normal': '平稳',
    'vial.level.high': '偏高',
    'vial.level.critical': '紧张',
    'vial.thousand': '{value}K',
    'vial.million': '{value}M',
    'vial.close': '关闭',
  },
  en: {
    'trigger.fallback': 'Select model',
    'trigger.loading': 'Loading models…',
    'trigger.aria': 'Select model, current {model}',
    'trigger.ariaEffort': 'Select model, current {model}, reasoning effort {effort}',
    'menu.aria': 'Model periodic table',
    'table.favorites': 'Favorites',
    'table.serial': 'Atomic number {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'No description for this model yet.',
    'table.empty': 'No models available',
    'table.loading': 'Refreshing model list…',
    'table.groupModels': '{n} models',
    'search.placeholder': 'Search name, symbol or number…',
    'search.clear': 'Clear search',
    'search.empty': 'No matching models.',
    'panel.usage': 'Usage',
    'panel.effort': 'Reasoning effort',
    'panel.ratio': 'Multiplier',
    'ratio.title': 'Billing multiplier ×{value}',
    'ratio.estimated': 'Reference multiplier ≈×{value} (from another relay provider or public pricing; approximate)',
    'panel.current': 'Current',
    'panel.use': 'Use this model',
    'panel.close': 'Close panel',
    'panel.hint': 'Click an effort level to switch to this model',
    'effort.providerDefault': 'Default',
    'effort.desc.off': 'No thinking; answer directly',
    'effort.desc.minimal': 'Minimal thinking, fastest replies',
    'effort.desc.xhigh': 'Extra-deep thinking for the hardest problems',
    'effort.desc.low': 'Quick answers for light, everyday questions',
    'effort.desc.medium': 'Balances latency and reasoning quality',
    'effort.desc.high': 'Thinks harder, suited to complex tasks',
    'effort.desc.extra': 'Maximum reasoning budget for hard problems',
    'effort.desc.fast': 'Quick answers for everyday questions',
    'effort.desc.deep': 'Deep reasoning for complex tasks',
    'effort.desc.standard': "The model's standard reasoning tier",
    'status.selecting': 'Switching…',
    'error.action': 'Model action failed: {message}',
    'error.sessionInUse': 'This session is already in use, possibly by another running DSH instance (such as dsh web or the desktop app). Quit other running DSH instances and try again.',
    'warning.groupLoad': '{name} failed to load: {message}',
    'effort.sliderAria': 'Reasoning effort slider',
    'effort.hint': 'Drag the rail or use arrow keys; release to apply',
    'effort.preview': 'Preview',
    'vial.title': 'Context insight',
    'vial.aria': 'Context insight, {percent}% used',
    'vial.ariaTokens': 'Context insight, total usage {total}',
    'vial.used': 'Context used',
    'vial.waiting': 'Waiting for the provider to report context capacity…',
    'vial.composition': 'Context composition',
    'vial.system': 'System prompt',
    'vial.tools': 'Tools',
    'vial.messages': 'Conversation',
    'vial.tokensTitle': 'Cumulative token usage',
    'vial.input': 'Input',
    'vial.cacheRead': 'Cache read',
    'vial.cacheWrite': 'Cache write',
    'vial.output': 'Output',
    'vial.summary': 'Total {total} · {percent}% cache hit',
    'vial.summaryNoCache': 'Total {total}',
    'vial.level.calm': 'Calm',
    'vial.level.normal': 'Steady',
    'vial.level.high': 'High',
    'vial.level.critical': 'Tight',
    'vial.thousand': '{value}K',
    'vial.million': '{value}M',
    'vial.close': 'Close',
  },
  ja: {
    'trigger.fallback': 'モデルを選択',
    'trigger.loading': 'モデルを読み込み中…',
    'trigger.aria': 'モデルを選択、現在 {model}',
    'trigger.ariaEffort': 'モデルを選択、現在 {model}、推論強度 {effort}',
    'menu.aria': 'モデル周期表',
    'table.favorites': 'よく使うモデル',
    'table.serial': '原子番号 {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'このモデルの説明はまだありません。',
    'table.empty': '利用可能なモデルがありません',
    'table.loading': 'モデル一覧を更新中…',
    'table.groupModels': '{n} モデル',
    'search.placeholder': '名前・記号・番号で検索…',
    'search.clear': '検索をクリア',
    'search.empty': '一致するモデルがありません。',
    'panel.usage': '用途',
    'panel.effort': '推論強度を選択 (Effort)',
    'panel.ratio': '倍率',
    'ratio.title': '課金倍率 ×{value}',
    'ratio.estimated': '参考倍率 ≈×{value}（他の中転プロバイダーまたは公開価格から換算、参考値）',
    'panel.current': '使用中',
    'panel.use': 'このモデルを使用',
    'panel.close': 'パネルを閉じる',
    'panel.hint': '推論強度をクリックするとこのモデルに切り替わります',
    'effort.providerDefault': 'デフォルト',
    'effort.desc.off': '思考せず直接回答',
    'effort.desc.minimal': '最小限の思考で最速応答',
    'effort.desc.xhigh': 'さらに深く思考、最難問向け',
    'effort.desc.low': '素早い応答、軽い質問向け',
    'effort.desc.medium': '遅延と推論品質のバランス',
    'effort.desc.high': 'より深く思考、複雑なタスク向け',
    'effort.desc.extra': '最大の推論予算で難問に挑む',
    'effort.desc.fast': '素早い応答、日常の質問向け',
    'effort.desc.deep': '複雑なタスク向けの深い推論',
    'effort.desc.standard': 'モデルの標準的な推論段階',
    'status.selecting': '切り替え中…',
    'error.action': 'モデル操作に失敗しました: {message}',
    'error.sessionInUse': 'このセッションは既に使用中です。他の DSH インスタンスが実行中の可能性があります。終了してから再試行してください。',
    'warning.groupLoad': '{name} の読み込みに失敗しました: {message}',
  },
  es: {
    'trigger.fallback': 'Seleccionar modelo',
    'trigger.loading': 'Cargando modelos…',
    'trigger.aria': 'Seleccionar modelo, actual {model}',
    'trigger.ariaEffort': 'Seleccionar modelo, {model} actual, esfuerzo de razonamiento {effort}',
    'menu.aria': 'Tabla periódica de modelos',
    'table.favorites': 'Favoritos',
    'table.serial': 'Número atómico {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'Este modelo aún no tiene descripción.',
    'table.empty': 'No hay modelos disponibles',
    'table.loading': 'Actualizando la lista de modelos…',
    'table.groupModels': '{n} modelos',
    'search.placeholder': 'Buscar por nombre, símbolo o número…',
    'search.clear': 'Borrar búsqueda',
    'search.empty': 'No hay modelos coincidentes.',
    'panel.usage': 'Uso',
    'panel.effort': 'Esfuerzo de razonamiento',
    'panel.ratio': 'Multiplicador',
    'ratio.title': 'Multiplicador de facturación ×{value}',
    'ratio.estimated': 'Multiplicador de referencia ≈×{value} (de otro proveedor de retransmisión o precios públicos; aproximado)',
    'panel.current': 'Actual',
    'panel.use': 'Usar este modelo',
    'panel.close': 'Cerrar panel',
    'panel.hint': 'Pulsa un nivel de esfuerzo para cambiar a este modelo',
    'effort.providerDefault': 'Predeterminado',
    'effort.desc.off': 'Sin razonamiento; responde directamente',
    'effort.desc.minimal': 'Razonamiento mínimo, respuesta más rápida',
    'effort.desc.xhigh': 'Razonamiento extra profundo para los problemas más difíciles',
    'effort.desc.low': 'Respuesta rápida para preguntas ligeras',
    'effort.desc.medium': 'Equilibra latencia y calidad de razonamiento',
    'effort.desc.high': 'Piensa más; para tareas complejas',
    'effort.desc.extra': 'Máximo presupuesto de razonamiento para problemas difíciles',
    'effort.desc.fast': 'Respuesta rápida para preguntas cotidianas',
    'effort.desc.deep': 'Razonamiento profundo para tareas complejas',
    'effort.desc.standard': 'El nivel de razonamiento estándar del modelo',
    'status.selecting': 'Cambiando…',
    'error.action': 'Error en la operación del modelo: {message}',
    'error.sessionInUse': 'Esta sesión ya está en uso, posiblemente por otra instancia de DSH en ejecución. Cierre las demás instancias y vuelva a intentarlo.',
    'warning.groupLoad': '{name} no pudo cargar: {message}',
  },
  fr: {
    'trigger.fallback': 'Sélectionnez le modèle',
    'trigger.loading': 'Chargement des modèles…',
    'trigger.aria': 'Sélectionnez le modèle, {model} actuel',
    'trigger.ariaEffort': 'Sélectionnez le modèle, {model} actuel, effort de raisonnement {effort}',
    'menu.aria': 'Classification périodique des modèles',
    'table.favorites': 'Favoris',
    'table.serial': 'Numéro atomique {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'Aucune description pour ce modèle.',
    'table.empty': 'Aucun modèle disponible',
    'table.loading': 'Actualisation de la liste des modèles…',
    'table.groupModels': '{n} modèles',
    'search.placeholder': 'Rechercher par nom, symbole ou numéro…',
    'search.clear': 'Effacer la recherche',
    'search.empty': 'Aucun modèle correspondant.',
    'panel.usage': 'Usage',
    'panel.effort': 'Effort de raisonnement',
    'panel.ratio': 'Multiplicateur',
    'ratio.title': 'Multiplicateur de facturation ×{value}',
    'ratio.estimated': 'Multiplicateur de référence ≈×{value} (d’un autre fournisseur de relais ou de prix publics ; indicatif)',
    'panel.current': 'Actuel',
    'panel.use': 'Utiliser ce modèle',
    'panel.close': 'Fermer le panneau',
    'panel.hint': 'Cliquez sur un niveau d’effort pour adopter ce modèle',
    'effort.providerDefault': 'Par défaut',
    'effort.desc.off': 'Sans raisonnement ; réponse directe',
    'effort.desc.minimal': 'Raisonnement minimal, réponse la plus rapide',
    'effort.desc.xhigh': 'Raisonnement encore plus profond pour les problèmes les plus durs',
    'effort.desc.low': 'Réponses rapides pour les questions simples',
    'effort.desc.medium': 'Équilibre entre latence et qualité de raisonnement',
    'effort.desc.high': 'Réfléchit davantage, pour les tâches complexes',
    'effort.desc.extra': 'Budget de raisonnement maximal pour les problèmes difficiles',
    'effort.desc.fast': 'Réponses rapides pour les questions courantes',
    'effort.desc.deep': 'Raisonnement approfondi pour les tâches complexes',
    'effort.desc.standard': 'Le niveau de raisonnement standard du modèle',
    'status.selecting': 'Changement…',
    'error.action': 'Échec de l’opération du modèle : {message}',
    'error.sessionInUse': 'Cette session est déjà utilisée, peut-être par une autre instance DSH en cours d’exécution. Fermez les autres instances et réessayez.',
    'warning.groupLoad': 'Échec du chargement de {name} : {message}',
  },
  de: {
    'trigger.fallback': 'Modell auswählen',
    'trigger.loading': 'Modelle werden geladen…',
    'trigger.aria': 'Modell auswählen, aktuell {model}',
    'trigger.ariaEffort': 'Modell auswählen, aktuell {model}, Argumentationsaufwand {effort}',
    'menu.aria': 'Modell-Periodensystem',
    'table.favorites': 'Favoriten',
    'table.serial': 'Ordnungszahl {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'Für dieses Modell gibt es noch keine Beschreibung.',
    'table.empty': 'Keine Modelle verfügbar',
    'table.loading': 'Modellliste wird aktualisiert…',
    'table.groupModels': '{n} Modelle',
    'search.placeholder': 'Nach Name, Symbol oder Nummer suchen…',
    'search.clear': 'Suche löschen',
    'search.empty': 'Keine passenden Modelle.',
    'panel.usage': 'Verwendung',
    'panel.effort': 'Argumentationsaufwand',
    'panel.ratio': 'Multiplikator',
    'ratio.title': 'Abrechnungsmultiplikator ×{value}',
    'ratio.estimated': 'Referenzmultiplikator ≈×{value} (von einem anderen Relay-Anbieter oder öffentlichen Preisen; Näherung)',
    'panel.current': 'Aktuell',
    'panel.use': 'Dieses Modell verwenden',
    'panel.close': 'Panel schließen',
    'panel.hint': 'Auf eine Aufwandsstufe klicken, um dieses Modell zu übernehmen',
    'effort.providerDefault': 'Standard',
    'effort.desc.off': 'Ohne Nachdenken; direkte Antwort',
    'effort.desc.minimal': 'Minimales Nachdenken, schnellste Antwort',
    'effort.desc.xhigh': 'Noch tieferes Nachdenken für die härtesten Probleme',
    'effort.desc.low': 'Schnelle Antworten für leichte Fragen',
    'effort.desc.medium': 'Balanciert Latenz und Argumentationsqualität',
    'effort.desc.high': 'Denkt tiefer, für komplexe Aufgaben',
    'effort.desc.extra': 'Maximales Argumentationsbudget für harte Probleme',
    'effort.desc.fast': 'Schnelle Antworten für Alltagsfragen',
    'effort.desc.deep': 'Tiefes Argumentieren für komplexe Aufgaben',
    'effort.desc.standard': 'Die Standard-Argumentationsstufe des Modells',
    'status.selecting': 'Wechsle…',
    'error.action': 'Modellvorgang fehlgeschlagen: {message}',
    'error.sessionInUse': 'Diese Sitzung wird bereits verwendet, möglicherweise von einer anderen laufenden DSH-Instanz. Beenden Sie andere Instanzen und versuchen Sie es erneut.',
    'warning.groupLoad': '{name} konnte nicht geladen werden: {message}',
  },
  ru: {
    'trigger.fallback': 'Выберите модель',
    'trigger.loading': 'Загрузка моделей…',
    'trigger.aria': 'Выберите модель, текущая {model}',
    'trigger.ariaEffort': 'Выберите модель, текущая {model}, усилие рассуждения {effort}',
    'menu.aria': 'Периодическая таблица моделей',
    'table.favorites': 'Часто используемые',
    'table.serial': 'Атомный номер {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'Описание этой модели пока отсутствует.',
    'table.empty': 'Нет доступных моделей',
    'table.loading': 'Обновление списка моделей…',
    'table.groupModels': 'Моделей: {n}',
    'search.placeholder': 'Поиск по названию, символу или номеру…',
    'search.clear': 'Очистить поиск',
    'search.empty': 'Нет подходящих моделей.',
    'panel.usage': 'Назначение',
    'panel.effort': 'Усилие рассуждения',
    'panel.ratio': 'Множитель',
    'ratio.title': 'Множитель тарификации ×{value}',
    'ratio.estimated': 'Ориентировочный множитель ≈×{value} (от другого провайдера ретрансляции или публичных цен; приблизительно)',
    'panel.current': 'Текущая',
    'panel.use': 'Использовать эту модель',
    'panel.close': 'Закрыть панель',
    'panel.hint': 'Нажмите уровень усилия, чтобы переключиться на эту модель',
    'effort.providerDefault': 'По умолчанию',
    'effort.desc.off': 'Без размышлений; прямой ответ',
    'effort.desc.minimal': 'Минимум размышлений, самый быстрый ответ',
    'effort.desc.xhigh': 'Ещё более глубокое размышление для самых сложных задач',
    'effort.desc.low': 'Быстрые ответы на простые вопросы',
    'effort.desc.medium': 'Баланс задержки и качества рассуждений',
    'effort.desc.high': 'Глубже размышляет, для сложных задач',
    'effort.desc.extra': 'Максимальный бюджет рассуждений для трудных задач',
    'effort.desc.fast': 'Быстрые ответы на повседневные вопросы',
    'effort.desc.deep': 'Глубокие рассуждения для сложных задач',
    'effort.desc.standard': 'Стандартный уровень рассуждений модели',
    'status.selecting': 'Переключение…',
    'error.action': 'Не удалось выполнить операцию с моделью: {message}',
    'error.sessionInUse': 'Этот сеанс уже используется, возможно, другим экземпляром DSH. Закройте другие экземпляры и повторите попытку.',
    'warning.groupLoad': '{name} не удалось загрузить: {message}',
  },
  pt: {
    'trigger.fallback': 'Selecione o modelo',
    'trigger.loading': 'Carregando modelos…',
    'trigger.aria': 'Selecione o modelo, atual {model}',
    'trigger.ariaEffort': 'Selecione o modelo, atual {model}, esforço de raciocínio {effort}',
    'menu.aria': 'Tabela periódica de modelos',
    'table.favorites': 'Favoritos',
    'table.serial': 'Número atômico {n}',
    'table.count': '{n} Elements',
    'table.noDescription': 'Este modelo ainda não tem descrição.',
    'table.empty': 'Nenhum modelo disponível',
    'table.loading': 'Atualizando a lista de modelos…',
    'table.groupModels': '{n} modelos',
    'search.placeholder': 'Buscar por nome, símbolo ou número…',
    'search.clear': 'Limpar pesquisa',
    'search.empty': 'Nenhum modelo correspondente.',
    'panel.usage': 'Uso',
    'panel.effort': 'Esforço de raciocínio',
    'panel.ratio': 'Multiplicador',
    'ratio.title': 'Multiplicador de cobrança ×{value}',
    'ratio.estimated': 'Multiplicador de referência ≈×{value} (de outro provedor de retransmissão ou preços públicos; aproximado)',
    'panel.current': 'Atual',
    'panel.use': 'Usar este modelo',
    'panel.close': 'Fechar painel',
    'panel.hint': 'Clique em um nível de esforço para mudar para este modelo',
    'effort.providerDefault': 'Padrão',
    'effort.desc.off': 'Sem raciocínio; resposta direta',
    'effort.desc.minimal': 'Raciocínio mínimo, resposta mais rápida',
    'effort.desc.xhigh': 'Raciocínio ainda mais profundo para os problemas mais difíceis',
    'effort.desc.low': 'Respostas rápidas para perguntas leves',
    'effort.desc.medium': 'Equilibra latência e qualidade de raciocínio',
    'effort.desc.high': 'Pensa mais; adequado a tarefas complexas',
    'effort.desc.extra': 'Orçamento máximo de raciocínio para problemas difíceis',
    'effort.desc.fast': 'Respostas rápidas para perguntas cotidianas',
    'effort.desc.deep': 'Raciocínio profundo para tarefas complexas',
    'effort.desc.standard': 'O nível de raciocínio padrão do modelo',
    'status.selecting': 'Trocando…',
    'error.action': 'Falha na operação do modelo: {message}',
    'error.sessionInUse': 'Esta sessão já está em uso, possivelmente por outra instância do DSH em execução. Feche as outras instâncias e tente novamente.',
    'warning.groupLoad': '{name} falhou ao carregar: {message}',
  },
};

const CSS = ` .mpt-root{position:relative;display:inline-flex;max-width:100%}
 .mpt-trigger{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 6px 0 8px;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary,#666);font:inherit;font-size:13px;line-height:20px;cursor:pointer;max-width:260px}
 .mpt-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06))}
 .mpt-trigger:disabled{color:var(--dsw-alias-label-dimmed,#999);cursor:not-allowed}
 .mpt-trigger:focus-visible{outline:none;box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4c8dff))}
 .mpt-trigger-icon{width:14px;height:14px;flex:none;opacity:.85}
 .mpt-trigger-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary,#1a1a1a)}
  .mpt-trigger-effort{color:#214ca4;font-size:12px;font-weight:550;white-space:nowrap;transition:color .18s ease}
  .mpt-trigger-effort[data-level="off"]{color:#64748b}
  .mpt-trigger-effort[data-level="minimal"]{color:#0f766e}
  .mpt-trigger-effort[data-level="low"]{color:#075776}
  .mpt-trigger-effort[data-level="medium"]{color:#214ca4}
  .mpt-trigger-effort[data-level="high"]{color:#5433ad}
  .mpt-trigger-effort[data-level="xhigh"]{color:#82287f}
  .mpt-trigger-effort[data-level="max"]{color:#9f1239}
  body[data-ds-dark-theme] .mpt-trigger-effort{color:#a0c8ff}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="off"]{color:#94a3b8}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="minimal"]{color:#5eead4}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="low"]{color:#88dafa}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="medium"]{color:#a0c8ff}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="high"]{color:#cabbff}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="xhigh"]{color:#f8c2ff}
  body[data-ds-dark-theme] .mpt-trigger-effort[data-level="max"]{color:#fda4af}
 .mpt-trigger-chevron{width:12px;height:12px;flex:none;opacity:.6;transition:transform .15s}
 .mpt-trigger[aria-expanded="true"] .mpt-trigger-chevron{transform:rotate(180deg)}

 .mpt-pop{--mpt-bg:var(--dsw-specific-menu,rgba(252,253,254,.7));--mpt-bg-solid:var(--dsw-alias-menu-group-header-fill,rgba(248,249,250,.94));--mpt-bg-soft:var(--dsw-alias-interactive-bg-hover,rgba(15,23,42,.05));--mpt-border:var(--dsw-alias-border-l2,rgba(0,0,0,.1));--mpt-border-strong:var(--dsw-alias-border-l3,rgba(0,0,0,.12));--mpt-text-1:var(--dsw-alias-label-primary,#1f2329);--mpt-text-2:var(--dsw-alias-label-secondary,#5b6270);--mpt-text-3:var(--dsw-alias-label-tertiary,#8b929e);--mpt-hover:var(--dsw-alias-interactive-bg-hover,rgba(15,23,42,.06));--mpt-danger-bg:var(--dsw-alias-interactive-bg-hover-danger,rgba(220,60,60,.09));--mpt-danger:var(--dsw-alias-state-error-primary,#d33a2c);--mpt-warn:var(--dsw-alias-state-warn-primary,#9a6700);--mpt-primary:#4c8dff;--mpt-scrollbar:var(--dsw-alias-scrollbar-bg-l1,rgba(0,0,0,.18));--mpt-scrollbar-hover:var(--dsw-alias-scrollbar-hover-l1,rgba(0,0,0,.32));position:fixed;z-index:1100;display:flex;flex-direction:column;padding:8px 10px 6px;border-radius:12px;background:var(--mpt-bg);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));color:var(--mpt-text-1);border:1px solid var(--mpt-border);box-shadow:0 12px 40px rgba(15,23,42,.16);font-size:11px;line-height:16px;--dsw-elevation-stroke-color:var(--mpt-border);--dsw-scrollbar-thumb:var(--mpt-scrollbar);--dsw-scrollbar-hover:var(--mpt-scrollbar-hover);--mpt-sym-s:65%;--mpt-sym-l:40%;--mpt-num-a:.9;--mpt-cell-a:.11;--mpt-cell-hover-a:.24;--mpt-border-a:.38;scrollbar-width:thin;scrollbar-color:var(--dsw-scrollbar-thumb) transparent}
 .mpt-pop *{box-sizing:border-box} .mpt-pop[data-mpt-theme="dark"],body[data-ds-dark-theme] .mpt-pop{--mpt-sym-l:66%;--mpt-num-a:.95;--mpt-cell-a:.16;--mpt-cell-hover-a:.3;--mpt-border-a:.5}

 .mpt-head{display:flex;align-items:center;gap:8px;padding:0 2px 6px;flex:none}
 .mpt-element{flex:none;width:40px;height:40px;border-radius:8px;display:grid;grid-template-rows:10px 1fr;align-items:center;justify-items:center;border:1.5px solid hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / .8);background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-cell-a))}
 .mpt-element-num{font-size:8px;line-height:10px;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-num-a));justify-self:start;padding-left:3px;font-variant-numeric:tabular-nums}
 .mpt-element-sym{font-size:15px;line-height:1;font-weight:600;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l));letter-spacing:-.02em}
 .mpt-head-text{min-width:0;flex:1}
 .mpt-title{display:flex;align-items:center;gap:5px;min-width:0}
 .mpt-title-name{font-size:13px;line-height:18px;font-weight:600;color:var(--mpt-text-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .mpt-provider-tag{flex:none;font-size:9.5px;line-height:12px;padding:0 5px;border-radius:999px;background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-cell-hover-a));color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
 .mpt-sub{font-size:10px;line-height:14px;color:var(--mpt-text-3);display:flex;gap:5px;flex-wrap:wrap}
 .mpt-desc{font-size:10px;line-height:14px;color:var(--mpt-text-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .mpt-search{position:relative;flex:none;width:160px}
 .mpt-search-icon{position:absolute;left:7px;top:50%;width:11px;height:11px;transform:translateY(-50%);opacity:.5;pointer-events:none}
 .mpt-search input{width:100%;height:24px;padding:0 24px 0 22px;border-radius:6px;border:1px solid var(--mpt-border);background:var(--mpt-bg-soft);color:var(--mpt-text-1);font:inherit;font-size:11px;outline:none}
 .mpt-search input::placeholder{color:var(--mpt-text-3)}
 .mpt-search input:focus{border-color:var(--mpt-primary);box-shadow:0 0 0 2px var(--mpt-primary)}
 .mpt-search-clear{position:absolute;right:2px;top:2px;width:20px;height:20px;border:0;border-radius:50%;background:transparent;color:var(--mpt-text-2);cursor:pointer;font-size:13px;line-height:20px;padding:0}
 .mpt-search-clear:hover{background:var(--mpt-hover)}

 .mpt-quick{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:0 2px 6px;flex:none}
 .mpt-quick-label{font-size:10px;color:var(--mpt-text-3);margin-right:1px}
 .mpt-chip{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px 0 5px;border-radius:999px;border:1px solid hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-border-a));background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-cell-a));color:var(--mpt-text-2);font:inherit;font-size:10px;line-height:1;cursor:pointer;white-space:nowrap;max-width:140px}
 .mpt-chip:hover,.mpt-chip[data-current="true"]{background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-cell-hover-a));color:var(--mpt-text-1)}
 .mpt-chip-sym{font-weight:700;font-size:10px;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
 .mpt-chip-name{overflow:hidden;text-overflow:ellipsis}
 .mpt-chip:disabled{opacity:.5;cursor:not-allowed}

 .mpt-body{flex:1;min-height:0;overflow:auto;padding:1px 1px 2px;scrollbar-width:thin}
 .mpt-grid{display:grid;grid-template-columns:repeat(var(--mpt-cols,9),minmax(0,1fr));gap:2px 3px}
 .mpt-group-label{grid-column:1 / -1;display:flex;align-items:center;gap:5px;padding:4px 1px 1px;font-size:9px;line-height:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mpt-text-3)}
 .mpt-group-dot{width:6px;height:6px;border-radius:50%;background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
 .mpt-group-name{color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l));font-weight:600}
 .mpt-group-count{font-weight:400;letter-spacing:0;text-transform:none}
 .mpt-cell{position:relative;min-width:0;height:48px;padding:3px 2px 2px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;cursor:pointer;display:grid;grid-template-rows:12px 1fr 9px;align-items:center;justify-items:center;text-align:center;transition:background .12s,box-shadow .12s}
 .mpt-cell:hover:not(:disabled){background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-cell-hover-a))}
 .mpt-cell:active:not(:disabled){transform:translateY(0)}
 .mpt-cell:focus-visible{outline:none;box-shadow:0 0 0 2px var(--mpt-primary)}
 .mpt-cell:disabled{cursor:not-allowed;opacity:.55}
 .mpt-cell-name{font-size:9px;line-height:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mpt-text-2);justify-self:stretch}
 .mpt-cell-sym{font-size:13px;line-height:1;font-weight:600;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l));letter-spacing:-.02em}
 /* 倍率像原子量一样落在元素格底部，缺数据时该行留空以保持整表对齐 */
  .mpt-cell-ratio{max-width:100%;overflow:hidden;white-space:nowrap;font-size:8px;line-height:9px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:0;color:var(--mpt-text-3);opacity:.85;pointer-events:none}
  .mpt-cell:hover .mpt-cell-ratio{opacity:1}
  .mpt-cell[data-current="true"] .mpt-cell-ratio{color:var(--mpt-primary);opacity:1}
  .mpt-cell-ratio[data-estimated="true"]{opacity:.72;font-style:italic}
  .mpt-cell[data-current="true"]{background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l) / var(--mpt-cell-hover-a));box-shadow:inset 0 -2px 0 var(--mpt-primary)}
 .mpt-cell[data-current="true"] .mpt-cell-sym,.mpt-cell[data-current="true"] .mpt-cell-name{color:var(--mpt-primary);font-weight:600}
 .mpt-cell[data-picked="true"]{box-shadow:0 0 0 2px var(--mpt-primary)}
 .mpt-cell[data-dim="true"]{opacity:.22}
 .mpt-status{padding:10px 6px;text-align:center;color:var(--mpt-text-3);font-size:11px;line-height:16px}

 .mpt-panel{position:absolute;right:8px;bottom:26px;width:184px;max-height:calc(100% - 72px);overflow:auto;padding:6px 8px 7px;border-radius:9px;background:var(--mpt-bg-solid,var(--mpt-bg));border:1px solid var(--mpt-border-strong);box-shadow:0 8px 24px rgba(15,23,42,.14);z-index:2;display:flex;flex-direction:column;gap:2px;scrollbar-width:thin}
 /* The effort panel floats over the model grid; keep it near-opaque so the
  starry rail and labels never fight the list behind it. */
 .mpt-pop[data-mpt-theme="light"] .mpt-panel{background:linear-gradient(180deg,rgba(253,253,255,.985),rgba(248,247,253,.985));box-shadow:0 8px 22px rgba(15,23,42,.18),inset 0 1px 0 rgba(255,255,255,.7)}
 .mpt-pop[data-mpt-theme="dark"] .mpt-panel{background:linear-gradient(180deg,rgba(32,31,40,.985),rgba(23,22,31,.985));border-color:rgba(255,255,255,.14);box-shadow:0 10px 26px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.06)}
 .mpt-panel-head{display:flex;align-items:center;gap:5px}
 .mpt-panel-logo{width:14px;height:14px;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
 .mpt-panel-symbol{flex:none;width:14px;font-size:11px;line-height:15px;font-weight:700;text-align:center;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
 .mpt-panel-main{min-width:0;flex:1;display:flex;flex-direction:column}
 .mpt-panel-title{font-size:11px;line-height:15px;font-weight:600;color:var(--mpt-text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .mpt-panel-status{font-size:9px;line-height:12px;color:var(--mpt-text-3)}
  .mpt-panel-ratio{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin:1px 0 2px;padding:3px 5px;border-radius:5px;background:var(--mpt-bg-soft);font-size:9.5px;line-height:13px;color:var(--mpt-text-3)}
  .mpt-panel-ratio-value{font-size:11px;line-height:14px;font-weight:650;color:var(--mpt-text-1);font-variant-numeric:tabular-nums}
  .mpt-panel-ratio-value[data-estimated="true"]{font-style:italic;color:var(--mpt-text-2)}
  .mpt-panel-close{margin-left:auto;flex:none;width:18px;height:18px;border:0;border-radius:4px;background:transparent;color:var(--mpt-text-3);cursor:pointer;font-size:12px;line-height:18px;padding:0}
 .mpt-panel-close:hover{background:var(--mpt-hover);color:var(--mpt-text-1)}
 .mpt-effort{display:flex;align-items:center;gap:6px;width:100%;padding:4px 6px;border-radius:6px;border:1px solid transparent;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
 .mpt-effort:hover:not(:disabled){background:var(--mpt-hover)}
 .mpt-effort[data-active="true"]{background:var(--mpt-hover);border-color:var(--mpt-border-strong)}
 .mpt-effort:disabled{opacity:.55;cursor:not-allowed}
 .mpt-effort-text{flex:1;min-width:0}
 .mpt-effort-name{font-size:11px;line-height:15px;font-weight:500;color:var(--mpt-text-1);display:flex;align-items:center;gap:5px}
 .mpt-effort-desc{font-size:9.5px;line-height:12px;color:var(--mpt-text-3)}
 .mpt-bars{display:flex;align-items:flex-end;gap:2px;height:13px;flex:none}
 .mpt-bars i{display:block;width:2px;border-radius:1px;background:var(--mpt-primary);opacity:.18}
 .mpt-bars i.on{opacity:1}
 .mpt-use{margin-top:2px;height:24px;border-radius:6px;border:0;background:var(--mpt-primary);color:#fff;font:inherit;font-size:10.5px;font-weight:500;cursor:pointer}
 .mpt-use:hover:not(:disabled){filter:brightness(1.05)}
 .mpt-use:disabled{opacity:.6;cursor:not-allowed}
 .mpt-hint{font-size:9.5px;line-height:12px;color:var(--mpt-text-3)}

 .mpt-foot{display:flex;align-items:center;gap:8px;flex:none;padding:4px 2px 0;border-top:1px solid var(--mpt-border)}
 .mpt-legend{display:flex;flex-wrap:wrap;gap:3px 8px;flex:1;min-width:0}
 .mpt-legend-item{display:inline-flex;align-items:center;gap:3px;font-size:9px;line-height:12px;color:var(--mpt-text-3);white-space:nowrap}
 .mpt-legend-item i{display:block;width:6px;height:6px;border-radius:2px;background:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
 .mpt-counter{font-size:9px;line-height:12px;color:var(--mpt-text-3);white-space:nowrap}
 .mpt-error{flex:none;margin:3px 2px 0;padding:4px 6px;border-radius:6px;background:var(--mpt-danger-bg);color:var(--mpt-danger);font-size:10px;line-height:14px;word-break:break-word}
.mpt-options{flex:none;display:flex;flex-direction:column;gap:2px;margin:4px 0 0;padding:5px 6px;border-top:1px solid var(--mpt-border);font-size:12px;line-height:18px;color:var(--mpt-text-1)}
.mpt-options:empty{display:none}
 .mpt-warn{flex:none;margin:3px 2px 0;padding:4px 6px;border-radius:6px;background:var(--mpt-bg-soft);color:var(--mpt-warn);font-size:10px;line-height:14px;word-break:break-word}

/* brand logos: inline SVG (24×24 viewBox) or inline app-icon data URI; monochrome marks inherit currentColor */
.mpt-logo,.mpt-cell-logo,.mpt-element-logo,.mpt-panel-logo,.mpt-chip-logo,.mpt-group-logo,.mpt-legend-logo{display:block;flex:none;pointer-events:none;object-fit:contain}
.mpt-cell-logo{width:18px;height:18px;color:hsl(var(--mpt-hue) var(--mpt-sym-s) var(--mpt-sym-l))}
.mpt-element-logo{width:22px;height:22px;margin-bottom:2px}
.mpt-panel-logo{width:14px;height:14px}
.mpt-chip-logo{width:12px;height:12px}
.mpt-group-logo{width:12px;height:12px}
.mpt-legend-logo{width:11px;height:11px}
.mpt-trigger-icon.mpt-logo{width:14px;height:14px}
@media (max-width:640px){
.mpt-search{width:120px}
.mpt-panel{right:6px;left:6px;width:auto;bottom:24px}
.mpt-cell{height:44px}
}`;

const KNOWN_SYMBOLS = [
  ['deepseek', 'Ds'], ['gemini', 'Ge'], ['claude', 'Cl'], ['chatgpt', 'Cg'], ['gpt', 'Gp'],
  ['qwen', 'Qw'], ['glm', 'Gl'], ['kimi', 'Km'], ['moonshot', 'Mo'], ['doubao', 'Db'],
  ['llama', 'Ll'], ['mistral', 'Mi'], ['mixtral', 'Mx'], ['grok', 'Gk'], ['ernie', 'Er'],
  ['hunyuan', 'Hy'], ['spark', 'Sp'], ['minimax', 'Mm'], ['yi', 'Yi'], ['baichuan', 'Bc'],
  ['step', 'St'], ['phi', 'Ph'], ['nemotron', 'Ne'], ['command', 'Cm'], ['embed', 'Em'],
  ['whisper', 'Wh'], ['flux', 'Fl'], ['sora', 'So'], ['veo', 'Ve'], ['imagen', 'Im'],
  ['tts', 'Tt'], ['dall', 'Da'], ['sd', 'Sd'], ['o1', 'O1'], ['o3', 'O3'], ['o4', 'O4'],
];

function capitalizeSymbol(text) {
  const first = text.charAt(0);
  const rest = text.slice(1);
  return (/[a-z]/.test(first) ? first.toUpperCase() : first) + (/[a-z]/.test(rest.charAt(0)) ? rest.toLowerCase() : rest);
}

/** Chemical-style symbol for a model id/name (e.g. `deepseek-chat` → `Ds`). */
function symbolOf(model) {
  const raw = String((model && (model.id || model.name)) || '?').toLowerCase();
  for (const entry of KNOWN_SYMBOLS) {
    const key = entry[0];
    if (raw === key || raw.startsWith(key) || raw.indexOf('/' + key) === 0 || raw.indexOf('-' + key) >= 0 || raw.indexOf('/' + key) >= 0) return entry[1];
  }
  const tokens = raw.split(/[^a-z0-9]+/).filter(Boolean);
  const alpha = tokens.filter((token) => /[a-z]/.test(token));
  if (alpha.length >= 2) return capitalizeSymbol(alpha[0].charAt(0) + (alpha[1].match(/[a-z0-9]/) || [''])[0]);
  const token = tokens[0] || raw.slice(0, 2) || '?';
  const letters = token.replace(/[^a-z0-9]/g, '');
  return capitalizeSymbol(letters.slice(0, 2) || '?');
}

/* @@LOGOS_BEGIN */
/** Brand logos (lobe-icons, MIT) as SVG inner markup; fill "currentColor" = monochrome silhouettes. */
const LOGOS = {
  anthropic: { body: "<path d=\"M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017l-1.344 3.46H0L6.57 3.522zm4.132 9.959L8.453 7.687 6.205 13.48H10.7z\"></path>", fill: "currentColor", fillRule: "evenodd" },
  openai: { body: "<path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path>", fill: "currentColor", fillRule: "evenodd" },
  grok: { body: "<path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path>", fill: "currentColor", fillRule: "evenodd" },
  xai: { body: "<path d=\"M6.469 8.776L16.512 23h-4.464L2.005 8.776H6.47zm-.004 7.9l2.233 3.164L6.467 23H2l4.465-6.324zM22 2.582V23h-3.659V7.764L22 2.582zM22 1l-9.952 14.095-2.233-3.163L17.533 1H22z\"></path>", fill: "currentColor", fillRule: "evenodd" },
  ollama: { body: "<path d=\"M7.905 1.09c.216.085.411.225.588.41.295.306.544.744.734 1.263.191.522.315 1.1.362 1.68a5.054 5.054 0 012.049-.636l.051-.004c.87-.07 1.73.087 2.48.474.101.053.2.11.297.17.05-.569.172-1.134.36-1.644.19-.52.439-.957.733-1.264a1.67 1.67 0 01.589-.41c.257-.1.53-.118.796-.042.401.114.745.368 1.016.737.248.337.434.769.561 1.287.23.934.27 2.163.115 3.645l.053.04.026.019c.757.576 1.284 1.397 1.563 2.35.435 1.487.216 3.155-.534 4.088l-.018.021.002.003c.417.762.67 1.567.724 2.4l.002.03c.064 1.065-.2 2.137-.814 3.19l-.007.01.01.024c.472 1.157.62 2.322.438 3.486l-.006.039a.651.651 0 01-.747.536.648.648 0 01-.54-.742c.167-1.033.01-2.069-.48-3.123a.643.643 0 01.04-.617l.004-.006c.604-.924.854-1.83.8-2.72-.046-.779-.325-1.544-.8-2.273a.644.644 0 01.18-.886l.009-.006c.243-.159.467-.565.58-1.12a4.229 4.229 0 00-.095-1.974c-.205-.7-.58-1.284-1.105-1.683-.595-.454-1.383-.673-2.38-.61a.653.653 0 01-.632-.371c-.314-.665-.772-1.141-1.343-1.436a3.288 3.288 0 00-1.772-.332c-1.245.099-2.343.801-2.67 1.686a.652.652 0 01-.61.425c-1.067.002-1.893.252-2.497.703-.522.39-.878.935-1.066 1.588a4.07 4.07 0 00-.068 1.886c.112.558.331 1.02.582 1.269l.008.007c.212.207.257.53.109.785-.36.622-.629 1.549-.673 2.44-.05 1.018.186 1.902.719 2.536l.016.019a.643.643 0 01.095.69c-.576 1.236-.753 2.252-.562 3.052a.652.652 0 01-1.269.298c-.243-1.018-.078-2.184.473-3.498l.014-.035-.008-.012a4.339 4.339 0 01-.598-1.309l-.005-.019a5.764 5.764 0 01-.177-1.785c.044-.91.278-1.842.622-2.59l.012-.026-.002-.002c-.293-.418-.51-.953-.63-1.545l-.005-.024a5.352 5.352 0 01.093-2.49c.262-.915.777-1.701 1.536-2.269.06-.045.123-.09.186-.132-.159-1.493-.119-2.73.112-3.67.127-.518.314-.95.562-1.287.27-.368.614-.622 1.015-.737.266-.076.54-.059.797.042zm4.116 9.09c.936 0 1.8.313 2.446.855.63.527 1.005 1.235 1.005 1.94 0 .888-.406 1.58-1.133 2.022-.62.375-1.451.557-2.403.557-1.009 0-1.871-.259-2.493-.734-.617-.47-.963-1.13-.963-1.845 0-.707.398-1.417 1.056-1.946.668-.537 1.55-.849 2.485-.849zm0 .896a3.07 3.07 0 00-1.916.65c-.461.37-.722.835-.722 1.25 0 .428.21.829.61 1.134.455.347 1.124.548 1.943.548.799 0 1.473-.147 1.932-.426.463-.28.7-.686.7-1.257 0-.423-.246-.89-.683-1.256-.484-.405-1.14-.643-1.864-.643zm.662 1.21l.004.004c.12.151.095.37-.056.49l-.292.23v.446a.375.375 0 01-.376.373.375.375 0 01-.376-.373v-.46l-.271-.218a.347.347 0 01-.052-.49.353.353 0 01.494-.051l.215.172.22-.174a.353.353 0 01.49.051zm-5.04-1.919c.478 0 .867.39.867.871a.87.87 0 01-.868.871.87.87 0 01-.867-.87.87.87 0 01.867-.872zm8.706 0c.48 0 .868.39.868.871a.87.87 0 01-.868.871.87.87 0 01-.867-.87.87.87 0 01.867-.872zM7.44 2.3l-.003.002a.659.659 0 00-.285.238l-.005.006c-.138.189-.258.467-.348.832-.17.692-.216 1.631-.124 2.782.43-.128.899-.208 1.404-.237l.01-.001.019-.034c.046-.082.095-.161.148-.239.123-.771.022-1.692-.253-2.444-.134-.364-.297-.65-.453-.813a.628.628 0 00-.107-.09L7.44 2.3zm9.174.04l-.002.001a.628.628 0 00-.107.09c-.156.163-.32.45-.453.814-.29.794-.387 1.776-.23 2.572l.058.097.008.014h.03a5.184 5.184 0 011.466.212c.086-1.124.038-2.043-.128-2.722-.09-.365-.21-.643-.349-.832l-.004-.006a.659.659 0 00-.285-.239h-.004z\"></path>", fill: "currentColor", fillRule: "evenodd" },
  meta: { body: "<path d=\"M6.897 4c1.915 0 3.516.932 5.43 3.376l.282-.373c.19-.246.383-.484.58-.71l.313-.35C14.588 4.788 15.792 4 17.225 4c1.273 0 2.469.557 3.491 1.516l.218.213c1.73 1.765 2.917 4.71 3.053 8.026l.011.392.002.25c0 1.501-.28 2.759-.818 3.7l-.14.23-.108.153c-.301.42-.664.758-1.086 1.009l-.265.142-.087.04a3.493 3.493 0 01-.302.118 4.117 4.117 0 01-1.33.208c-.524 0-.996-.067-1.438-.215-.614-.204-1.163-.56-1.726-1.116l-.227-.235c-.753-.812-1.534-1.976-2.493-3.586l-1.43-2.41-.544-.895-1.766 3.13-.343.592C7.597 19.156 6.227 20 4.356 20c-1.21 0-2.205-.42-2.936-1.182l-.168-.184c-.484-.573-.837-1.311-1.043-2.189l-.067-.32a8.69 8.69 0 01-.136-1.288L0 14.468c.002-.745.06-1.49.174-2.23l.1-.573c.298-1.53.828-2.958 1.536-4.157l.209-.34c1.177-1.83 2.789-3.053 4.615-3.16L6.897 4zm-.033 2.615l-.201.01c-.83.083-1.606.673-2.252 1.577l-.138.199-.01.018c-.67 1.017-1.185 2.378-1.456 3.845l-.004.022a12.591 12.591 0 00-.207 2.254l.002.188c.004.18.017.36.04.54l.043.291c.092.503.257.908.486 1.208l.117.137c.303.323.698.492 1.17.492 1.1 0 1.796-.676 3.696-3.641l2.175-3.4.454-.701-.139-.198C9.11 7.3 8.084 6.616 6.864 6.616zm10.196-.552l-.176.007c-.635.048-1.223.359-1.82.933l-.196.198c-.439.462-.887 1.064-1.367 1.807l.266.398c.18.274.362.56.55.858l.293.475 1.396 2.335.695 1.114c.583.926 1.03 1.6 1.408 2.082l.213.262c.282.326.529.54.777.673l.102.05c.227.1.457.138.718.138.176.002.35-.023.518-.073.338-.104.61-.32.813-.637l.095-.163.077-.162c.194-.459.29-1.06.29-1.785l-.006-.449c-.08-2.871-.938-5.372-2.2-6.798l-.176-.189c-.67-.683-1.444-1.074-2.27-1.074z\"></path>", fill: "currentColor", fillRule: "evenodd" },
  deepseek: { body: "<path d=\"M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z\" fill=\"#4D6BFE\"></path>" },
  zhipu: { body: "<path d=\"M11.991 23.503a.24.24 0 00-.244.248.24.24 0 00.244.249.24.24 0 00.245-.249.24.24 0 00-.22-.247l-.025-.001zM9.671 5.365a1.697 1.697 0 011.099 2.132l-.071.172-.016.04-.018.054c-.07.16-.104.32-.104.498-.035.71.47 1.279 1.186 1.314h.366c1.309.053 2.338 1.173 2.286 2.523-.052 1.332-1.152 2.38-2.478 2.327h-.174c-.715.018-1.274.64-1.239 1.368 0 .124.018.23.053.337.209.373.54.658.96.8.75.23 1.517-.125 1.9-.782l.018-.035c.402-.64 1.17-.96 1.92-.711.854.284 1.378 1.226 1.099 2.167a1.661 1.661 0 01-2.077 1.102 1.711 1.711 0 01-.907-.711l-.017-.035c-.2-.323-.463-.58-.851-.711l-.056-.018a1.646 1.646 0 00-1.954.746 1.66 1.66 0 01-1.065.764 1.677 1.677 0 01-1.989-1.279c-.209-.906.332-1.83 1.257-2.043a1.51 1.51 0 01.296-.035h.018c.68-.071 1.151-.622 1.116-1.333a1.307 1.307 0 00-.227-.693 2.515 2.515 0 01-.366-1.403 2.39 2.39 0 01.366-1.208c.14-.195.21-.444.227-.693.018-.71-.506-1.261-1.186-1.332l-.07-.018a1.43 1.43 0 01-.299-.07l-.05-.019a1.7 1.7 0 01-1.047-2.114 1.68 1.68 0 012.094-1.101zm-5.575 10.11c.26-.264.639-.367.994-.27.355.096.633.379.728.74.095.362-.007.748-.267 1.013-.402.41-1.053.41-1.455 0a1.062 1.062 0 010-1.482zm14.845-.294c.359-.09.738.024.992.297.254.274.344.665.237 1.025-.107.36-.396.634-.756.718-.551.128-1.1-.22-1.23-.781a1.05 1.05 0 01.757-1.26zm-.064-4.39c.314.32.49.753.49 1.206 0 .452-.176.886-.49 1.206-.315.32-.74.5-1.185.5-.444 0-.87-.18-1.184-.5a1.727 1.727 0 010-2.412 1.654 1.654 0 012.369 0zm-11.243.163c.364.484.447 1.128.218 1.691a1.665 1.665 0 01-2.188.923c-.855-.36-1.26-1.358-.907-2.228a1.68 1.68 0 011.33-1.038c.593-.08 1.183.169 1.547.652zm11.545-4.221c.368 0 .708.2.892.524.184.324.184.724 0 1.048a1.026 1.026 0 01-.892.524c-.568 0-1.03-.47-1.03-1.048 0-.579.462-1.048 1.03-1.048zm-14.358 0c.368 0 .707.2.891.524.184.324.184.724 0 1.048a1.026 1.026 0 01-.891.524c-.569 0-1.03-.47-1.03-1.048 0-.579.461-1.048 1.03-1.048zm10.031-1.475c.925 0 1.675.764 1.675 1.706s-.75 1.705-1.675 1.705-1.674-.763-1.674-1.705c0-.942.75-1.706 1.674-1.706zm-2.626-.684c.362-.082.653-.356.761-.718a1.062 1.062 0 00-.238-1.028 1.017 1.017 0 00-.996-.294c-.547.14-.881.7-.752 1.257.13.558.675.907 1.225.783zm0 16.876c.359-.087.644-.36.75-.72a1.062 1.062 0 00-.237-1.019 1.018 1.018 0 00-.985-.301 1.037 1.037 0 00-.762.717c-.108.361-.017.754.239 1.028.245.263.606.377.953.305l.043-.01zM17.19 3.5a.631.631 0 00.628-.64c0-.355-.279-.64-.628-.64a.631.631 0 00-.628.64c0 .355.28.64.628.64zm-10.38 0a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64a.631.631 0 00-.628.64c0 .355.279.64.628.64zm-5.182 7.852a.631.631 0 00-.628.64c0 .354.28.639.628.639a.63.63 0 00.627-.606l.001-.034a.62.62 0 00-.628-.64zm5.182 9.13a.631.631 0 00-.628.64c0 .355.279.64.628.64a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64zm10.38.018a.631.631 0 00-.628.64c0 .355.28.64.628.64a.631.631 0 00.628-.64c0-.355-.279-.64-.628-.64zm5.182-9.148a.631.631 0 00-.628.64c0 .354.279.639.628.639a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64zm-.384-4.992a.24.24 0 00.244-.249.24.24 0 00-.244-.249.24.24 0 00-.244.249c0 .142.122.249.244.249zM11.991.497a.24.24 0 00.245-.248A.24.24 0 0011.99 0a.24.24 0 00-.244.249c0 .133.108.236.223.247l.021.001zM2.011 6.36a.24.24 0 00.245-.249.24.24 0 00-.244-.249.24.24 0 00-.244.249.24.24 0 00.244.249zm0 11.263a.24.24 0 00-.243.248.24.24 0 00.244.249.24.24 0 00.244-.249.252.252 0 00-.244-.248zm19.995-.018a.24.24 0 00-.245.248.24.24 0 00.245.25.24.24 0 00.244-.25.252.252 0 00-.244-.248z\" fill=\"#3859FF\" fill-rule=\"nonzero\"></path>" },
  qwen: { body: "<path d=\"M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z\" fill=\"#082dff\"></path>" },
  kimi: { body: "<path d=\"M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z\" fill=\"#1783FF\"></path><path d=\"M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z\" fill=\"currentColor\"></path>" },
  gemini: { body: "<path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"#3186FF\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#mpt-li-gemini-0-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#mpt-li-gemini-1-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#mpt-li-gemini-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-gemini-0-_R_0_\" x1=\"7\" x2=\"11\" y1=\"15.5\" y2=\"12\"><stop stop-color=\"#08B962\"></stop><stop offset=\"1\" stop-color=\"#08B962\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-gemini-1-_R_0_\" x1=\"8\" x2=\"11.5\" y1=\"5.5\" y2=\"11\"><stop stop-color=\"#F94543\"></stop><stop offset=\"1\" stop-color=\"#F94543\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-gemini-2-_R_0_\" x1=\"3.5\" x2=\"17.5\" y1=\"13.5\" y2=\"12\"><stop stop-color=\"#FABC12\"></stop><stop offset=\".46\" stop-color=\"#FABC12\" stop-opacity=\"0\"></stop></linearGradient></defs>" },
  google: { body: "<path d=\"M23 12.245c0-.905-.075-1.565-.236-2.25h-10.54v4.083h6.186c-.124 1.014-.797 2.542-2.294 3.569l-.021.136 3.332 2.53.23.022C21.779 18.417 23 15.593 23 12.245z\" fill=\"#4285F4\"></path><path d=\"M12.225 23c3.03 0 5.574-.978 7.433-2.665l-3.542-2.688c-.948.648-2.22 1.1-3.891 1.1a6.745 6.745 0 01-6.386-4.572l-.132.011-3.465 2.628-.045.124C4.043 20.531 7.835 23 12.225 23z\" fill=\"#34A853\"></path><path d=\"M5.84 14.175A6.65 6.65 0 015.463 12c0-.758.138-1.491.361-2.175l-.006-.147-3.508-2.67-.115.054A10.831 10.831 0 001 12c0 1.772.436 3.447 1.197 4.938l3.642-2.763z\" fill=\"#FBBC05\"></path><path d=\"M12.225 5.253c2.108 0 3.529.892 4.34 1.638l3.167-3.031C17.787 2.088 15.255 1 12.225 1 7.834 1 4.043 3.469 2.197 7.062l3.63 2.763a6.77 6.77 0 016.398-4.572z\" fill=\"#EB4335\"></path>" },
  claude: { body: "<path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path>" },
  doubao: { body: "<path d=\"M5.31 15.756c.172-3.75 1.883-5.999 2.549-6.739-3.26 2.058-5.425 5.658-6.358 8.308v1.12C1.501 21.513 4.226 24 7.59 24a6.59 6.59 0 002.2-.375c.353-.12.7-.248 1.039-.378.913-.899 1.65-1.91 2.243-2.992-4.877 2.431-7.974.072-7.763-4.5l.002.001z\" fill=\"#1E37FC\"></path><path d=\"M22.57 10.283c-1.212-.901-4.109-2.404-7.397-2.8.295 3.792.093 8.766-2.1 12.773a12.782 12.782 0 01-2.244 2.992c3.764-1.448 6.746-3.457 8.596-5.219 2.82-2.683 3.353-5.178 3.361-6.66a2.737 2.737 0 00-.216-1.084v-.002z\" fill=\"#37E1BE\"></path><path d=\"M14.303 1.867C12.955.7 11.248 0 9.39 0 7.532 0 5.883.677 4.545 1.807 2.791 3.29 1.627 5.557 1.5 8.125v9.201c.932-2.65 3.097-6.25 6.357-8.307.5-.318 1.025-.595 1.569-.829 1.883-.801 3.878-.932 5.746-.706-.222-2.83-.718-5.002-.87-5.617h.001z\" fill=\"#A569FF\"></path><path d=\"M17.305 4.961a199.47 199.47 0 01-1.08-1.094c-.202-.213-.398-.419-.586-.622l-1.333-1.378c.151.615.648 2.786.869 5.617 3.288.395 6.185 1.898 7.396 2.8-1.306-1.275-3.475-3.487-5.266-5.323z\" fill=\"#1E37FC\"></path>" },
  hunyuan: { body: "<circle cx=\"12\" cy=\"12\" fill=\"#0055E9\" r=\"12\"></circle><path d=\"M12 0c.518 0 1.028.033 1.528.096A6.188 6.188 0 0112.12 12.28l-.12.001c-2.99 0-5.242 2.179-5.554 5.11-.223 2.086.353 4.412 2.242 6.146C3.672 22.1 0 17.479 0 12 0 5.373 5.373 0 12 0z\" fill=\"#A8DFF5\"></path><path d=\"M5.286 5a2.438 2.438 0 01.682 3.38c-3.962 5.966-3.215 10.743 2.648 15.136C3.636 22.056 0 17.452 0 12c0-1.787.39-3.482 1.09-5.006.253-.435.525-.872.817-1.311A2.438 2.438 0 015.286 5z\" fill=\"#0055E9\"></path><path d=\"M12.98.04c.272.021.543.053.81.093.583.106 1.117.254 1.538.44 6.638 2.927 8.07 10.052 1.748 15.642a4.125 4.125 0 01-5.822-.358c-1.51-1.706-1.3-4.184.357-5.822.858-.848 3.108-1.223 4.045-2.441 1.257-1.634 2.122-6.009-2.523-7.506L12.98.039z\" fill=\"#00BCFF\"></path><path d=\"M13.528.096A6.187 6.187 0 0112 12.281a5.75 5.75 0 00-1.71.255c.147-.905.595-1.784 1.321-2.501.858-.848 3.108-1.223 4.045-2.441 1.27-1.651 2.14-6.104-2.676-7.554.184.014.367.033.548.056z\" fill=\"#ECECEE\"></path>" },
  spark: { body: "<path d=\"M2 13.08C2 9.182 4.772 6.367 9.32 2.122c-.65 7.883 6.41 8.272 5.023 12.214-.99 2.815-4.244 1.949-4.59 1.342 0 0 1.212.347 1.385-.866.174-1.213-2.252-1.862-3.81-4.937-2.6 2.988-.954 9.008 4.2 9.008 4.764 0 6.583-4.937 4.894-8.099 0 0 4.071.693 4.418 3.811.346 3.119-3.638 8.533-9.095 8.403C6.288 22.868 2 18.84 2 13.08z\" fill=\"#3DC8F9\"></path><path d=\"M17.852 6.107L11.615 0c-.52 5.933.866 8.374 4.894 9.485 2.729.753 3.307 1.04 4.504 2.772-.338-2.407-.78-3.812-3.161-6.15z\" fill=\"#EA0100\"></path><path clip-rule=\"evenodd\" d=\"M9.033 18.323c.709.354 1.542.56 2.495.56 4.764 0 6.583-4.937 4.894-8.099 0 0 4.071.693 4.418 3.811.156 1.403-.565 3.27-1.902 4.89-3.458 1.57-7.29.84-9.905-1.162z\" fill=\"#1652D8\" fill-rule=\"evenodd\"></path>" },
  yi: { body: "<path d=\"M18.62 13.927c.611 0 1.107.505 1.107 1.128v5.817c0 .623-.496 1.128-1.108 1.128a1.118 1.118 0 01-1.108-1.128v-5.817c0-.623.496-1.128 1.108-1.128zM16.59 3.052a1.094 1.094 0 011.562-.129c.466.404.522 1.116.126 1.59l-5.938 7.111v9.147c0 .624-.496 1.129-1.108 1.129a1.118 1.118 0 01-1.108-1.129v-9.477l.003-.088.01-.087c.015-.232.102-.462.261-.654l6.192-7.413zM2.906 2.256a1.094 1.094 0 011.559.157l4.387 5.45a1.142 1.142 0 01-.155 1.587 1.094 1.094 0 01-1.559-.157l-4.387-5.45a1.144 1.144 0 01.06-1.498l.095-.09z\"></path><ellipse cx=\"20.146\" cy=\"10.692\" fill=\"#00FF25\" rx=\"1.354\" ry=\"1.379\"></ellipse>", fill: "currentColor", fillRule: "evenodd" },
  baichuan: { body: "<defs><linearGradient id=\"mpt-li-baichuan-_R_0_\" x1=\"17.764%\" x2=\"100%\" y1=\"8.678%\" y2=\"91.322%\"><stop offset=\"0%\" stop-color=\"#FEC13E\"></stop><stop offset=\"100%\" stop-color=\"#FF6933\"></stop></linearGradient></defs><path d=\"M7.333 2h-3.2l-2 4.333V17.8L0 22h5.2l2.028-4.2L7.333 2zm7.334 0h-5.2v20h5.2V2zM16.8 7.733H22V22h-5.2V7.733zM22 2h-5.2v4.133H22V2z\" fill=\"url(#mpt-li-baichuan-_R_0_)\" fill-rule=\"nonzero\"></path>" },
  minimax: { body: "<defs><linearGradient id=\"mpt-li-minimax-_R_0_\" x1=\"0%\" x2=\"100.182%\" y1=\"50.057%\" y2=\"50.057%\"><stop offset=\"0%\" stop-color=\"#E2167E\"></stop><stop offset=\"100%\" stop-color=\"#FE603C\"></stop></linearGradient></defs><path d=\"M16.278 2c1.156 0 2.093.927 2.093 2.07v12.501a.74.74 0 00.744.709.74.74 0 00.743-.709V9.099a2.06 2.06 0 012.071-2.049A2.06 2.06 0 0124 9.1v6.561a.649.649 0 01-.652.645.649.649 0 01-.653-.645V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v7.472a2.037 2.037 0 01-2.048 2.026 2.037 2.037 0 01-2.048-2.026v-12.5a.785.785 0 00-.788-.753.785.785 0 00-.789.752l-.001 15.904A2.037 2.037 0 0113.441 22a2.037 2.037 0 01-2.048-2.026V18.04c0-.356.292-.645.652-.645.36 0 .652.289.652.645v1.934c0 .263.142.506.372.638.23.131.514.131.744 0a.734.734 0 00.372-.638V4.07c0-1.143.937-2.07 2.093-2.07zm-5.674 0c1.156 0 2.093.927 2.093 2.07v11.523a.648.648 0 01-.652.645.648.648 0 01-.652-.645V4.07a.785.785 0 00-.789-.78.785.785 0 00-.789.78v14.013a2.06 2.06 0 01-2.07 2.048 2.06 2.06 0 01-2.071-2.048V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v3.8a2.06 2.06 0 01-2.071 2.049A2.06 2.06 0 010 12.9v-1.378c0-.357.292-.646.652-.646.36 0 .653.29.653.646V12.9c0 .418.343.757.766.757s.766-.339.766-.757V9.099a2.06 2.06 0 012.07-2.048 2.06 2.06 0 012.071 2.048v8.984c0 .419.343.758.767.758.423 0 .766-.339.766-.758V4.07c0-1.143.937-2.07 2.093-2.07z\" fill=\"url(#mpt-li-minimax-_R_0_)\" fill-rule=\"nonzero\"></path>" },
  stepfun: { body: "<path d=\"M22.012 0h1.032v.927H24v.968h-.956V3.78h-1.032V1.896h-1.878v-.97h1.878V0zM2.6 12.371V1.87h.969v10.502h-.97zm10.423.66h10.95v.918h-6.208v9.579h-4.742V13.03zM5.629 3.333v12.356H0v4.51h10.386V8L20.859 8l-.003-4.668-15.227.001z\" fill=\"url(#mpt-li-stepfun-_R_0_)\" fill-rule=\"evenodd\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-stepfun-_R_0_\" x1=\"1.646\" x2=\"18.342\" y1=\"1.916\" y2=\"22.091\"><stop stop-color=\"#01A9FF\"></stop><stop offset=\"1\" stop-color=\"#0160FF\"></stop></linearGradient></defs>" },
  mistral: { body: "<path d=\"M3.428 3.4h3.429v3.428H3.428V3.4zm13.714 0h3.43v3.428h-3.43V3.4z\" fill=\"gold\"></path><path d=\"M3.428 6.828h6.857v3.429H3.429V6.828zm10.286 0h6.857v3.429h-6.857V6.828z\" fill=\"#FFAF00\"></path><path d=\"M3.428 10.258h17.144v3.428H3.428v-3.428z\" fill=\"#FF8205\"></path><path d=\"M3.428 13.686h3.429v3.428H3.428v-3.428zm6.858 0h3.429v3.428h-3.429v-3.428zm6.856 0h3.43v3.428h-3.43v-3.428z\" fill=\"#FA500F\"></path><path d=\"M0 17.114h10.286v3.429H0v-3.429zm13.714 0H24v3.429H13.714v-3.429z\" fill=\"#E10500\"></path>" },
  nova: { body: "<g mask=\"url(#mpt-li-nova-0-_R_0_)\"><mask height=\"23.2727\" id=\"mpt-li-nova-0-_R_0_\" maskUnits=\"userSpaceOnUse\" style=\"mask-type:luminance\" width=\"23.2727\" x=\"0\" y=\".3636\"><path d=\"M23.127 0.364H0v23.272h23.127z\" fill=\"#fff\"></path></mask><mask height=\"23.2727\" id=\"mpt-li-nova-1-_R_0_\" maskUnits=\"userSpaceOnUse\" style=\"mask-type:alpha\" width=\"23.2727\" x=\"0\" y=\".3636\"><path d=\"M12.993 17.295l1.115 1.122c0.051 0.051 0.067 0.127 0.04 0.194l-1.744 4.449A0.902 0.902 0 0 1 11.564 23.636c-0.371 0-0.705-0.229-0.84-0.576l-2.51-6.403-4.06 4.085a0.179 0.179 0 0 1-0.254 0l-1.024-1.029a0.182 0.182 0 0 1 0-0.256l5.011-5.042a0.945 0.945 0 0 1 0.607-0.289 0.909 0.909 0 0 1 0.896 0.574l2.176 5.549 1.132-2.892a0.18 0.18 0 0 1 0.297-0.062z m5.981-14.037l-4.061 4.085-2.509-6.403a0.902 0.902 0 0 0-1.04-0.555c-0.301 0.067-0.541 0.296-0.653 0.586l-1.731 4.416a0.182 0.182 0 0 0 0.04 0.194l1.115 1.122c0.092 0.092 0.247 0.06 0.296-0.062L11.564 3.749l2.175 5.548a0.902 0.902 0 0 0 1.48 0.31l5.034-5.066a0.182 0.182 0 0 0 0-0.256L19.229 3.256a0.179 0.179 0 0 0-0.254 0zM6.239 13.139l-2.875-1.14 5.514-2.189c0.356-0.142 0.593-0.498 0.571-0.902a0.945 0.945 0 0 0-0.288-0.611l-5.008-5.04a0.179 0.179 0 0 0-0.254 0L2.876 4.287a0.182 0.182 0 0 0 0 0.257l4.06 4.085-6.364 2.525a0.909 0.909 0 0 0 0 1.691l4.421 1.754a0.175 0.175 0 0 0 0.194-0.04l1.115-1.121a0.182 0.182 0 0 0-0.062-0.298z m16.315-1.986l-4.422-1.754a0.175 0.175 0 0 0-0.192 0.04l-1.115 1.122a0.182 0.182 0 0 0 0.061 0.298L19.761 12l-5.514 2.189a0.913 0.913 0 0 0-0.571 0.902c0.013 0.231 0.125 0.447 0.287 0.611l5.011 5.041a0.179 0.179 0 0 0 0.254 0l1.023-1.03a0.182 0.182 0 0 0 0-0.256l-4.06-4.085 6.364-2.525a0.909 0.909 0 0 0 0-1.691z\" fill=\"#fff\"></path></mask><g mask=\"url(#mpt-li-nova-1-_R_0_)\"><path d=\"M-2.12 25.182h27.235V-1.17H-2.12z\" fill=\"url(#mpt-li-nova-2-_R_0_)\"></path></g></g><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-nova-2-_R_0_\" x1=\"24.4822\" x2=\"-1.5171\" y1=\"24.824\" y2=\"-1.0189\"><stop stop-color=\"#ff6200\"></stop><stop offset=\".399\" stop-color=\"#e433ff\"></stop><stop offset=\".96\" stop-color=\"#6842ff\"></stop></linearGradient></defs>" },
  perplexity: { body: "<path d=\"M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z\" fill=\"#22B8CD\" fill-rule=\"nonzero\"></path>" },
  openrouter: { body: "<path d=\"M18.654 3.87a5.087 5.087 0 110 10.174L23.7 19.09c.64.641.187 1.737-.72 1.737H8.48a8.479 8.479 0 010-16.958h10.175zM8.479 7.26a5.087 5.087 0 100 10.176 5.087 5.087 0 000-10.175z\" fill=\"#C8FF00\"></path>" },
  siliconcloud: { body: "<path clip-rule=\"evenodd\" d=\"M22.956 6.521H12.522c-.577 0-1.044.468-1.044 1.044v3.13c0 .577-.466 1.044-1.043 1.044H1.044c-.577 0-1.044.467-1.044 1.044v4.174C0 17.533.467 18 1.044 18h10.434c.577 0 1.044-.467 1.044-1.043v-3.13c0-.578.466-1.044 1.043-1.044h9.391c.577 0 1.044-.467 1.044-1.044V7.565c0-.576-.467-1.044-1.044-1.044z\" fill=\"#6E29F6\" fill-rule=\"evenodd\"></path>" },
  volcengine: { body: "<path d=\"M19.44 10.153l-2.936 11.586a.215.215 0 00.214.261h5.87a.215.215 0 00.214-.261l-2.95-11.586a.214.214 0 00-.412 0zM3.28 12.778l-2.275 8.96A.214.214 0 001.22 22h4.532a.212.212 0 00.214-.165.214.214 0 000-.097l-2.276-8.96a.214.214 0 00-.41 0z\" fill=\"#00E5E5\"></path><path d=\"M7.29 5.359L3.148 21.738a.215.215 0 00.203.261h8.29a.214.214 0 00.215-.261L7.7 5.358a.214.214 0 00-.41 0z\" fill=\"#006EFF\"></path><path d=\"M14.44.15a.214.214 0 00-.41 0L8.366 21.739a.214.214 0 00.214.261H19.9a.216.216 0 00.171-.078.214.214 0 00.044-.183L14.439.15z\" fill=\"#006EFF\"></path><path d=\"M10.278 7.741L6.685 21.736a.214.214 0 00.214.264h7.17a.215.215 0 00.214-.264L10.688 7.741a.214.214 0 00-.41 0z\" fill=\"#00E5E5\"></path>" },
  wenxin: { body: "<path d=\"M11.32 1.176a1.4 1.4 0 011.36 0l8.64 4.843c.421.234.68.67.68 1.141v9.68c0 .472-.259.908-.68 1.143l-8.64 4.84a1.4 1.4 0 01-1.36 0l-8.64-4.84A1.31 1.31 0 012 16.84V7.159c0-.471.259-.907.68-1.142l8.64-4.84zm7.42 13.839V8.227L12.002 12 12 19.551l6.059-3.394a1.31 1.31 0 00.68-1.142zM12.68 4.833a1.393 1.393 0 00-1.36 0L5.944 7.846c-.421.235-.68.67-.68 1.142v6.027c0 .47.259.905.68 1.142l2.795 1.566V11.09a1.546 1.546 0 00.221.79 1.527 1.527 0 01-.216-.834l.004-.094.02-.15.018-.084.017-.062.039-.117.062-.142.035-.065.081-.13.094-.122.084-.091.08-.075.125-.1.071-.048.134-.076 5.87-3.29-2.796-1.566z\" fill=\"url(#mpt-li-wenxin-_R_0_)\"></path><path d=\"M12 11.088c0-.875-.73-1.584-1.631-1.584a1.66 1.66 0 00-.855.237c-.027.016-.055.033-.08.05a2.361 2.361 0 00-.123.093c-.022.02-.045.038-.066.059l-.048.045-.063.067c-.014.016-.028.031-.04.048a2.303 2.303 0 00-.094.125l-.042.069a1.7 1.7 0 00-.07.13l-.036.081a.764.764 0 00-.022.06c-.01.03-.02.058-.028.087l-.017.062a.883.883 0 00-.03.16c-.002.025-.007.05-.008.074a1.527 1.527 0 00.213.929c.302.508.85.792 1.414.792.277 0 .558-.068.814-.212l.815-.457v-.914L12 11.088z\" fill=\"#012F8D\"></path><defs><linearGradient id=\"mpt-li-wenxin-_R_0_\" x1=\"9.155%\" x2=\"90.531%\" y1=\"75.177%\" y2=\"25.028%\"><stop offset=\"0%\" stop-color=\"#0A51C3\"></stop><stop offset=\"100%\" stop-color=\"#23A4FB\"></stop></linearGradient></defs>" },
  yuanbao: { body: "<path d=\"M7.063 1.664C5.198 3.338 4.395 6.67 5.782 8.568c1.47 2.014 4.79 1.745 6.953.113 2.434-1.84 6.033-1.793 7.23.953.91 2.207.067 4.927-2.113 6.483-4.302 3.097-10.577 2.52-13.472-1.444-2.86-3.915-1.35-9.696 2.683-13.011v.002z\" fill=\"#fff\"></path><path d=\"M12.007.647C5.384.647.015 5.734.015 12.007s5.369 11.36 11.992 11.36C18.631 23.366 24 18.28 24 12.006 24 5.732 18.631.647 12.007.647zm5.846 15.472C13.55 19.216 7.275 18.64 4.38 14.675 1.521 10.759 3.03 4.979 7.064 1.664 5.199 3.338 4.396 6.67 5.782 8.568c1.47 2.014 4.791 1.745 6.954.112 2.433-1.838 6.032-1.792 7.23.954.91 2.207.067 4.926-2.113 6.483v.002z\" fill=\"#00CC70\"></path><path d=\"M14.801 14.904a.669.669 0 01-.536-.269l-1.02-1.37a.67.67 0 01.006-.806l1.02-1.328a.668.668 0 011.059.815l-.712.925.72.963a.67.67 0 01-.535 1.066l-.002.004zm-3.931-2.001c0 1.797-.356 2.135-1.16 2.135-.806 0-1.162-.338-1.162-2.135 0-1.796.357-2.134 1.161-2.134.805 0 1.162.338 1.162 2.134h-.001z\" fill=\"#1C1C1C\"></path>" },
  internlm: { body: "<path d=\"M5.54 19.662s2.24-.25 2.365-.29c.125-.042 2.45.082 2.45.082l1.493.374 1.37.498.373.125 2.033-.748 2.45-.373 1.659.041 1.286.166.54.166-.042 2.242-1.12-.291-2.159-.166-1.494.124-1.286.291-1.161.374-.83.332-1.744-.664-2.116-.416H7.158l-1.618.291v-2.158z\" fill-opacity=\".5\"></path><path d=\"M13.46 23c-3.773-2.078-7.78-.832-7.82-.819l-.453.144v-2.86l.24-.078c.174-.056 4.324-1.354 8.366.871l-.333.607c-3.244-1.786-6.66-1.115-7.58-.885V21.4c1.203-.286 4.595-.834 7.913.993L13.46 23V23z\"></path><path d=\"M13.413 23l-.334-.607c3.319-1.827 6.71-1.279 7.914-.993v-1.419c-.92-.231-4.337-.9-7.58.885l-.334-.607c4.042-2.225 8.192-.927 8.366-.87l.24.077v2.862l-.452-.147c-.04-.013-4.046-1.258-7.82.819z\"></path><path d=\"M17.756 16.476a.904.904 0 00-.264-.651.822.822 0 00-.632-.255.997.997 0 00-.644.293c-.175.212-.26.433-.259.685a.874.874 0 00.256.632c.175.187.39.272.644.255.246 0 .459-.1.633-.293a.97.97 0 00.268-.667l-.002.001zM10.769 17.143a.928.928 0 00.264-.658.993.993 0 00-.262-.679.908.908 0 00-.633-.227 1.089 1.089 0 00-.644.274 1.005 1.005 0 00-.265.685c0 .25.089.465.264.643.17.187.383.271.636.255.26-.008.471-.1.639-.293z\" fill-opacity=\".5\"></path><path d=\"M13.4 19.65c-.693 0-1.374-.058-1.895-.192-1.403-.36-2.52-1.01-3.413-1.986-.929-1.017-.988-1.996-1.05-3.033-.008-.133-.016-.267-.026-.405-.083-1.147-.626-2.941-.631-2.958l-.043-.141.086-.119A6.966 6.966 0 019.44 8.441c1.128-.47 2.47-.716 4.105-.752 2.721-.159 5.688.973 7.056 2.692l.086.109-.62 2.89c-.006.155-.052.968-.276 2.63-.263 1.947-2.668 3.061-3.903 3.377-.628.162-1.57.262-2.488.262zm-6.41-8.603c.134.46.538 1.912.613 2.944.01.139.018.277.026.412.06 1.01.109 1.809.896 2.672.815.89 1.837 1.484 3.125 1.814 1.092.28 3.061.194 4.091-.071.887-.228 3.24-1.19 3.468-2.889.24-1.786.272-2.593.273-2.6v-.026l.572-2.664c-.9-1.728-1.433-2.082-2.578-2.514-1.206-.455-2.677.075-3.903.148h-.01c-3.126.068-5.418-.935-6.574 2.773h.001z\"></path><path d=\"M19.545 10.862c.223.573.317.86.526 1.386 0 0 .552-.887.727-1.522.175-.641.068-1.458-.07-2.221-.344-1.282-.612-1.381-1.647-2.14a8.668 8.668 0 00-1.565-.84 12.303 12.303 0 00-3.83-.8 12.175 12.175 0 00-3.842.57 8.258 8.258 0 00-1.602.745c-1.075.695-1.823 1.674-2.24 2.932-.112.473-.29.927-.245 1.365.2 2.01 1.512 2.893 1.422 2.409-.117-.625-.042-.994.119-1.592.304-1.13 1.025-1.965 2.163-2.497h.004c.221-.062 1.344-.7 2.834.062.396.17 1.088.629 1.434.618.347-.01.846-.345 1.21-.572.683-.428 1.33-.574 2.184-.303 1.243.39 2.005 1.274 2.418 2.401z\"></path><path d=\"M1.217 9.86l.934.274 1.071-.055.77-.522.825-.742.604-.825.77-.797.741-.467 1.016-.22-.687 1.209-.577.576-1.209 1.676-.549.825-.632.44-.907.604s-.797.165-.879.192c-.081.028-.741.138-.741.138l-.577-.028-.44-.137.412-.825.056-.604v-.714l-.001.002z\" fill-opacity=\".5\"></path><path d=\"M3.607 5.108l-.083.63-.22.441-.274.412-.688.412.825.412.907.357.934.193.412.028.99-.688 1.043-.934-.357-.11-1.29-.137-.963-.358-.687-.356-.55-.302z\" fill-opacity=\".5\"></path><path d=\"M1.521 12.399c-.29 0-.596-.018-.917-.051L0 12.278l.298-.19.159-.173c.022-.033.085-.144.19-.377v-.002c.17-.365.228-.975.177-1.813l-.036-.564.435.36c.454.376 1.024.466 1.74.272.64-.182 1.337-.78 2.068-1.774.673-.968 1.64-1.624 2.88-1.952l.116-.031.783.61-.704-.05a2.182 2.182 0 00-.191.206l-.014.017-.018.016c-.404.718-.982 1.426-1.56 2.201l-.008.014c-.089.156-.18.317-.279.477v.009l-.032.051c-.592.962-1.243 1.683-1.935 2.145-.635.445-1.49.67-2.548.67v-.001zm-.5-.505c1.194.077 2.124-.112 2.77-.567l.005-.003c.626-.417 1.223-1.078 1.773-1.964a.244.244 0 01.041-.074c.098-.159.19-.321.28-.48v-.001c.392-.75.842-1.417 1.343-1.988-.748.33-1.341.82-1.8 1.481l-.004.006c-.808 1.101-1.572 1.742-2.333 1.958-.673.182-1.263.15-1.764-.095.01.69-.068 1.207-.237 1.573-.026.058-.05.108-.072.153h-.002z\"></path><path d=\"M1.577 12.399c-.29 0-.596-.018-.917-.051l.05-.486c1.371.145 2.425-.035 3.136-.535l.006-.003c.626-.417 1.222-1.078 1.772-1.963a.277.277 0 01.079-.116l.32.37a.22.22 0 00.072-.141l-.005.058-.03.052c-.592.962-1.243 1.683-1.935 2.145-.636.445-1.49.67-2.548.67zM5.751 7.717a9.381 9.381 0 01-.311.016c-.823.029-1.7-.2-2.615-.682.792-.512 1.013-1.096.982-1.621.189.15.386.281.591.393 1.345.758 2.766.878 5.195.198l-.165-.46c-2.308.637-3.558.532-4.793-.165a3.803 3.803 0 01-.967-.759l-.033-.036-.5-.542.094.697c.014.058.3 1.417-1.01 2.08l-.398.201.383.228c1.073.638 2.114.96 3.094.96l.453-.507v-.001zM11.93 15.21a.405.405 0 01-.366-.253c-.326-.745-.582-1.055-.969-1.525-.39-.474-1.223-1.277-1.36-1.393-.184-.156-.236-.368-.126-.515.055-.072.219-.219.556.005.683.452 2.198 1.812 2.608 2.904.15.397 0 .667-.201.749a.367.367 0 01-.143.028h.001zM14.877 15.23a.37.37 0 01-.146-.03c-.201-.085-.346-.357-.192-.752.424-1.086 1.957-2.427 2.645-2.87.34-.22.502-.072.556.002.109.147.054.358-.131.512-.139.115-.982.905-1.379 1.376-.392.465-.651.772-.988 1.513a.404.404 0 01-.364.25v-.002z\"></path><path d=\"M16.382 3.316c.01-.566-.265-1.054-.827-1.462-.57-.4-1.252-.602-2.045-.608-.792-.006-1.471.189-2.031.587-.563.401-.85.884-.857 1.445.002.176.017.336.04.486 2.1-.676 3.981-.62 5.64.167.045-.21.072-.414.08-.616v.001z\" fill-opacity=\".5\"></path><path d=\"M7.6 14.716l-.01-.024a1.824 1.824 0 01-.072-.192l-.059-.189-.388.013-.03.326c.002.013.009.044.016.1v.011c.003.02.004.036.008.052a.555.555 0 01-.164.431c-.112.12-.258.172-.45.164-.24-.01-.32-.105-.358-.176-.105-.19-.112-.291-.107-.336.015-.123.04-.254.077-.385.055-.206.013-.444-.126-.708l-.143-.272a1.787 1.787 0 01-.14-.384.974.974 0 01.022-.458.641.641 0 01.264-.374.695.695 0 01.496-.1l.015.002h.015c.192 0 .349.02.469.051a2.208 2.208 0 01-.027-.58 1.5 1.5 0 00-.38-.107H6.52l-.095-.008a1.369 1.369 0 00-.826.189c-.272.16-.456.394-.544.7a1.691 1.691 0 00-.03.815c.008.041.017.09.033.136.043.135.113.285.21.446.148.243.193.323.205.35l.005.009c.018.033.022.084.01.15l-.005.023a7.4 7.4 0 01-.034.172c-.115.298-.127.574-.036.815a.964.964 0 00.486.558c.134.066.288.108.46.125.094.01.192.01.294.005a.957.957 0 00.784-.454 1.13 1.13 0 00.17-.87l-.004-.026H7.6zM21.925 12.059a1.165 1.165 0 00-.556-.697h-.001a1.325 1.325 0 00-.797-.175l-.031.003-.093.011h-.008a1.553 1.553 0 00-.528.197 1.959 1.959 0 01-.016.563l.1-.04c.128-.053.302-.095.532-.13l.013-.002a.567.567 0 01.474.103c.155.113.26.254.32.428.05.164.057.305.022.43a2.77 2.77 0 01-.144.41 9.169 9.169 0 01-.191.383.908.908 0 00-.102.57c.024.176.05.322.078.446a.608.608 0 01-.036.329l-.003.006c-.037.117-.235.18-.35.208-.263.063-.381-.033-.451-.12a.78.78 0 01-.173-.51l.004-.053a.806.806 0 01.014-.093l-.008-.337-.431.01-.046.185a1.285 1.285 0 01-.064.188l-.011.027-.005.029c-.05.307.013.598.187.868l.004.006c.19.274.463.426.787.437.087.005.17.002.25-.004.192-.018.363-.069.509-.15a.992.992 0 00.459-.567c.085-.252.068-.527-.05-.816l-.03-.171-.002-.013a.306.306 0 01.015-.18c.045-.108.106-.233.181-.375.098-.173.162-.32.196-.444a.665.665 0 00.033-.152 1.75 1.75 0 00-.053-.806l.002-.002zM16.59 3.853c.033-.185.053-.359.06-.533.012-.648-.301-1.209-.93-1.667-.609-.427-1.344-.646-2.184-.653-.843-.008-1.575.207-2.176.633-.628.45-.951 1.002-.96 1.643v.006c.002.128.01.256.026.39a.38.38 0 00-.095.23v.01c0 .216.032.433.097.643l.001.006c.09.265.245.518.46.75l.063.068.567.063c.485.282 1.132.433 1.928.447h.103c.587 0 1.1-.072 1.527-.213l.011-.004c.16-.063.316-.138.465-.224.452.043.791-.18.965-.633l.043-.046-.002-.065c.067-.205.184-.608.03-.851h.001zM11.643 2.03c.514-.365 1.149-.547 1.888-.542.74.006 1.38.196 1.903.562.497.361.735.774.727 1.255-.004.089-.01.18-.023.274a6.882 6.882 0 00-2.685-.527c-.816 0-1.67.13-2.558.39a4.038 4.038 0 01-.006-.165c.006-.482.253-.89.754-1.247zm4.513 2.293l-.165.357s-.215.311-.45.272l-.092-.015-.078.049a2.724 2.724 0 01-.454.226c-.397.13-.89.192-1.462.184-.708-.014-1.276-.14-1.688-.38l-.037-.021-.048-.03-.491-.054c-.094-.11-.226-.34-.226-.34l-.135-.392-.008-.204c1.988-.626 3.79-.574 5.355.155.002.029-.02.193-.02.193zm.147.364v-.004l.003.004h-.003z\"></path>", fill: "currentColor", fillRule: "evenodd" },
  qingyan: { body: "<path d=\"M6.075 10.494C7.6 9.446 9.768 8.759 12.222 8.759c2.453 0 4.622.687 6.147 1.735.77.53 1.352 1.133 1.74 1.77C20 10 20 10 20.687 9.362a9.276 9.276 0 00-1.008-.8c-1.958-1.347-4.598-2.143-7.457-2.143-2.858 0-5.499.796-7.457 2.144-1.955 1.345-3.325 3.322-3.325 5.647 0 2.326 1.37 4.303 3.322 5.646C6.721 21.205 9.362 22 12.22 22c2.859 0 5.5-.795 7.457-2.144C21.63 18.513 23 16.538 23 14.21c0-1.48-.554-2.817-1.46-3.94-.046 1.036-.41 2.03-1.012 2.937.099.325.149.663.15 1.003 0 1.33-.782 2.664-2.313 3.717-1.524 1.048-3.692 1.735-6.146 1.735-2.453 0-4.623-.687-6.147-1.735C4.544 16.874 3.76 15.54 3.76 14.21c.003-1.33.785-2.663 2.315-3.716z\" fill=\"#3762FF\"></path><path d=\"M3.747 11.494c-.62 1.77-.473 3.365.332 4.51.806 1.144 2.254 1.813 4.117 1.813 1.86 0 4.029-.68 6.021-2.1 1.993-1.42 3.35-3.251 3.967-5.017.62-1.769.473-3.364-.332-4.51-.806-1.143-2.254-1.812-4.117-1.812-1.86 0-4.029.68-6.021 2.099-1.993 1.42-3.35 3.252-3.967 5.017zm-2.228-.79c.8-2.28 2.487-4.498 4.83-6.167C8.691 2.866 11.33 2 13.734 2c2.4 0 4.678.874 6.045 2.817 1.366 1.943 1.431 4.394.633 6.674-.8 2.282-2.487 4.499-4.83 6.168-2.344 1.67-4.981 2.536-7.387 2.537-2.4 0-4.678-.874-6.045-2.817-1.368-1.943-1.431-4.396-.633-6.674h.002z\" fill=\"#1041F3\"></path>" },
  azure: { body: "<path d=\"M7.242 1.613A1.11 1.11 0 018.295.857h6.977L8.03 22.316a1.11 1.11 0 01-1.052.755h-5.43a1.11 1.11 0 01-1.053-1.466L7.242 1.613z\" fill=\"url(#mpt-li-azure-0-_R_0_)\"></path><path d=\"M18.397 15.296H7.4a.51.51 0 00-.347.882l7.066 6.595c.206.192.477.298.758.298h6.226l-2.706-7.775z\" fill=\"#0078D4\"></path><path d=\"M15.272.857H7.497L0 23.071h7.775l1.596-4.73 5.068 4.73h6.665l-2.707-7.775h-7.998L15.272.857z\" fill=\"url(#mpt-li-azure-1-_R_0_)\"></path><path d=\"M17.193 1.613a1.11 1.11 0 00-1.052-.756h-7.81.035c.477 0 .9.304 1.052.756l6.748 19.992a1.11 1.11 0 01-1.052 1.466h-.12 7.895a1.11 1.11 0 001.052-1.466L17.193 1.613z\" fill=\"url(#mpt-li-azure-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-azure-0-_R_0_\" x1=\"8.247\" x2=\"1.002\" y1=\"1.626\" y2=\"23.03\"><stop stop-color=\"#114A8B\"></stop><stop offset=\"1\" stop-color=\"#0669BC\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-azure-1-_R_0_\" x1=\"14.042\" x2=\"12.324\" y1=\"15.302\" y2=\"15.888\"><stop stop-opacity=\".3\"></stop><stop offset=\".071\" stop-opacity=\".2\"></stop><stop offset=\".321\" stop-opacity=\".1\"></stop><stop offset=\".623\" stop-opacity=\".05\"></stop><stop offset=\"1\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-azure-2-_R_0_\" x1=\"12.841\" x2=\"20.793\" y1=\"1.626\" y2=\"22.814\"><stop stop-color=\"#3CCBF4\"></stop><stop offset=\"1\" stop-color=\"#2892DF\"></stop></linearGradient></defs>" },
  microsoft: { body: "<path d=\"M11.49 2H2v9.492h9.492V2h-.002z\" fill=\"#F25022\"></path><path d=\"M22 2h-9.492v9.492H22V2z\" fill=\"#7FBA00\"></path><path d=\"M11.49 12.508H2V22h9.492v-9.492h-.002z\" fill=\"#00A4EF\"></path><path d=\"M22 12.508h-9.492V22H22v-9.492z\" fill=\"#FFB900\"></path>" },
  copilot: { body: "<path d=\"M16.295 5.29l-0.242 0.986h-2.32c-1.721 0-3.22 1.197-3.638 2.902l-2.101 8.593H3.798c-2.44 0-4.229-2.342-3.637-4.761l2.106-8.612c0.557-2.274 2.556-3.87 4.85-3.87h5.54c2.44 0 4.23 2.343 3.638 4.761\" fill=\"url(#mpt-li-copilot-0-_R_0_)\"></path><path d=\"M16.295 5.29l-0.242 0.986h-2.32c-1.721 0-3.22 1.197-3.638 2.902l-2.101 8.593H3.798c-2.44 0-4.229-2.342-3.637-4.761l2.106-8.612c0.557-2.274 2.556-3.87 4.85-3.87h5.54c2.44 0 4.23 2.343 3.638 4.761\" fill=\"url(#mpt-li-copilot-1-_R_0_)\"></path><path d=\"M7.752 18.758l0.242-0.986h2.321c1.72 0 3.22-1.197 3.637-2.903l2.102-8.593h4.196c2.439 0 4.228 2.343 3.637 4.762l-2.107 8.611c-0.556 2.274-2.555 3.87-4.85 3.87h-5.54c-2.44 0-4.229-2.342-3.638-4.761\" fill=\"url(#mpt-li-copilot-2-_R_0_)\"></path><path d=\"M7.752 18.758l0.242-0.986h2.321c1.72 0 3.22-1.197 3.637-2.903l2.102-8.593h4.196c2.439 0 4.228 2.343 3.637 4.762l-2.107 8.611c-0.556 2.274-2.555 3.87-4.85 3.87h-5.54c-2.44 0-4.229-2.342-3.638-4.761\" fill=\"url(#mpt-li-copilot-3-_R_0_)\"></path><defs><radialGradient cx=\"0\" cy=\"0\" gradientTransform=\"matrix(-9.77133 19.8405 38.9403 15.7727 12.674 0.587)\" gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-copilot-0-_R_0_\" r=\"1\"><stop offset=\".25\" stop-color=\"#109df2\"></stop><stop offset=\".72\" stop-color=\"#aad445\"></stop><stop offset=\".97\" stop-color=\"#ffd400\"></stop></radialGradient><radialGradient cx=\"0\" cy=\"0\" gradientTransform=\"matrix(-9.94414 20.7959 24.6537 12.5336 21.948 4.756)\" gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-copilot-2-_R_0_\" r=\"1\"><stop offset=\".07\" stop-color=\"#8c48ff\"></stop><stop offset=\".5\" stop-color=\"#f2598a\"></stop><stop offset=\".9\" stop-color=\"#ffb152\"></stop></radialGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-copilot-1-_R_0_\" x1=\"8.275\" x2=\"8.177\" y1=\"0.534\" y2=\"17.776\"><stop stop-color=\"#3dcbff\"></stop><stop offset=\".25\" stop-color=\"#0588f7\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-copilot-3-_R_0_\" x1=\"15.839\" x2=\"15.829\" y1=\"5.211\" y2=\"9.907\"><stop offset=\".06\" stop-color=\"#f8adfa\"></stop><stop offset=\".71\" stop-color=\"#a86edd\" stop-opacity=\"0\"></stop></linearGradient></defs>" },
  codex: { body: "<path d=\"M19.503 0H4.496A4.496 4.496 0 000 4.496v15.007A4.496 4.496 0 004.496 24h15.007A4.496 4.496 0 0024 19.503V4.496A4.496 4.496 0 0019.503 0z\" fill=\"#fff\"></path><path d=\"M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388zm3.482 10.565a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z\" fill=\"url(#mpt-li-codex-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"mpt-li-codex-_R_0_\" x1=\"12\" x2=\"12\" y1=\"3\" y2=\"21\"><stop stop-color=\"#B1A7FF\"></stop><stop offset=\".5\" stop-color=\"#7A9DFF\"></stop><stop offset=\"1\" stop-color=\"#3941FF\"></stop></linearGradient></defs>" },
  // Third-party app icons: 48x48 PNG data URIs, inlined so the picker works offline.
  workbuddy: { src: "data:image/png;base64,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" },
  raccoon: { src: "data:image/png;base64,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" },
  autoclaw: { src: "data:image/png;base64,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" },
  qoder: { src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAI7klEQVR42s1aXWxUxxX+zszc2d27u3fXNiEmCmlDIgqSIc2PEwclKFVEoXmo2r6UFNqStEkKeWmbtC/hIVVeWqkCoiQN0EgJlagA5YdKUKkOEm0UCUJoqdPWNoX8YFJaiL1473rt3Xvnpw93dzFgr3eNDTnSyrJ3fff7zpw55ztzhjCJcc7jUsaWCyG+w7lYTkTzAQhcHVPW2tNaq3eUUr8PguAdrVVpog/SpX9gjPF43F0rpfw1Y2wOAFhrcS2MKIJnjBkMguDnpdLo74wxelICQohMMpk6yLlzu7UGAAIAbNzrapoZ95JEDFqrvxeLha8opYYvIyCEyKRS3keMsVZrbQlAHJ8vKxFR3BiTGxnxFyil8qh6lTHGksn0uxXwwecQPADErbUBY6y1gpUBAAcA100+4jjysYrnY80+mTEGzhkY4yAicM7BGJuNvcMBlBhjNxDRQBgGx4hzHvO87CAAt4qn4adxDmMMxsbGUCqVamSMMYgc48J1XWitZ5JMdV+UfH94jpAy9iARpSqhIxsFrrVGLpeD67ro6OhAV9c9WLJkCbLZLIrFInp6etDd/Tb6+vqQTCaRSCRmiggDoIgoJWXsQeE4ztoKo4Y8L4SA7/uIx+N4/PHHsG7dOtx1153gnF/2Wd/38dprO/Diiy/hxIkT8DwPsVhsJogwAMZxxBrKZlsHKkWqIfBDQ0Po6urCli2b0NnZWXuvCoqIaj+rpHK5HF5+eSu2b9+OgYFPkcl4kFJCKQ1g+kSstaeppaUtbKTCCiEwODiItWvXYNu2rUgkElBKgTEGIqoVnUu+AMaYGpEzZ87ghRdewquvvopz584hm81CCAGl1LQrNrW0tNlGPb927Rrs2PFazeMThc0knrqIyIcffojNW57Hzp07MZzPI5vJRAlBm+ar9VQEOOcoFAq4++5OHDjwNoQQtWwzjSWH0gqOcAAAx3v78fym5/H662/AHx2B67lRbTWNhxVPJNxn62kRrTWklHjrrTfR3t5+kSebyn3GAAQIXonW0CLWnsIdD3VhUVcHhoeG8b/+07ChAcV5w1tDTOX9XC6HjRufweLFi6GUqq1AMzY+3P6RP4nukSM4XOrFR+EZ+LoI79Y0sr/5Em74i4NzW/+F4PAgKC0aIjFpCFW9n0y6OHr0fbS3t8Na23ToVMF/3P8RfnVqBw4uPIFieQySO5DkgBOHMRraajjpOEgD/uY+FF46Dko6wBTpltWTB4VCAStXrsK8efNgjJk2+Df37sWye5dhz3v7EPNctJGHJCUgwAFrwYhBMgn4CnZMIfNMB1KP3ALjBwCn6RGo2qpVK2GtbbrwVMFv27Yd3169GiP5AtrSLbDaQEHDwMCOixELG4G1BHM+hPfjxXAWerBjGiBqnoDWGplMBkuXLgERNeX9Kvjdu/dgw4Yn4XkeHCGhtGqsxoYGrFXC/cZ82JKu62Y2WfwrpZDJZDB37tyLuqNGsg3nHL29vVi/fgPS6TQYUU3gNSoUbGAQu2cOKMHrplVWL2dLKSGlnFbKfOqpp1EoFCClhDam2V4SCA14ewIsIwFlJ2h+m5TOjYYOYwz79+9Hd/cBtLS0XJAJBJBkDed3awGKMVCsfl/BZqMJ37p1Gzgf98UmAs+vT8Dqyb054ZED4cqyUDNhwxjDyZMncfjwe0ilUtBaRwCUAWuNQdycAgJTN6tMR1fPGAEAOHToEM6fP3+hYjOCLWnIpS3gNyZgA934ClxNAlXr7e2/LGatBdyv3whidCXyv3kCxuiG0181/oeGBi809IxgRxRit7civmIezIiasrLOGIFIRheRz+ebzkQXnTgR4P10caQwdZPut1M3bGyyGuA4DnK5IfT19dcakqYykmAwQ2Wk1y9E/IHrYQvhjHu/7gpUq/HevXtrfW7DqY8T9LkSkg9/Ed5PFsP4swO+LoFISmSxa9du9Pf3QwiBMAynXvXAwIQh0j+8FS2/vB22rGf1uI7V74U5RkdH8eijP8DwcB6O40ApNXE4VRzMr4uh9bk7kX3uy7CBiQ5s6BoR0FojnU7j6NG/YdWqVThy5H0IIcAYu+xsh1iEUj65AOlHb4U5X442IOHarcAFWe2hp+cDrFjxVTzxxHocP34cnPNa12btBWWflC60HwCMZh18w4Usai2T4JzjlVdewX33LcfTT/8MAwMDNSIqDGGtxXw2F5Ywo3JhRipxNe7b2tqglMKmTZuxbNl9ePbZX+Czzz5DzImBiNAZXwRp+UXd1mxa3WOVeqItlUphdHQU3d3deOONNxGGITo6OnBL9ia86/fgZPgfuCwxNRFb0RpmXC9Q0VAoGxT3nIItKtAkaZgnEu7G6WiiaueVSqXg+z727fsj3vrDXiSli2/d+TUcFB+gFJbAdQUUTQyaYhzkClCcgxiL1KqpEAgMijs/Acom+n2io8VmDnfrFT3Oo5RbHC3igc77cdP3bsNfV54H0gIYVbDKVroUAhyKgHOCOl1EYdsJQFukvrsAziIveqYrUPjtCQxv7AElxYRtpbX2NHmet1MIudpGU70rGqMyxsAYQ37ERzwU8O5oh/PITYjfex1Yi4y8qCx0roywL4/Sn8+i9KczUP8di/7fk0isaEesaw7CfxdQ3P1JpJ/4ZSpWERFTKthFiYT7UCLh7m9mwNEIEUMWphiCNMBvdCHmu6CEgCmE0J+OQp8twYYGLCkAyarTYZiiirxNAEs5UXBf7vyAiOTY2OhD40dM8Rkfp1bjNjBRVa5IbHJYBJoQgbXjqvn4WB//3iQjJm6t1Zzzs0I43wRQntFpfFUO80rMx3jU2LM6UtlOKaPLRCTL5fKPgqB8lKpj1nQ608M575jJUJoFC4hIaq3/WSjkbzPGmPGDbi+V8j4eN+iW12A6jwYH3TcrpfyLKrFSyh8Z8RdorY4Rsep+CAAoXCgzuMpXDVQFA4hYXGt1rDKl9yeUEkqpfKHg31Uuj33fWjtIRJKIxDVaCUZEgoiktXawVBpbVyj4ndUrBpPeVrnkus39QjgPc86XE9EXrvJ1m1Na63eUCnfVu27zf8a4M+8W9zVnAAAAAElFTkSuQmCC" },
  zcode: { src: "data:image/png;base64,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" },
  codearts: { src: "data:image/png;base64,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" },
  trae: { src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABVUlEQVR42mPk4ub9zzCEARPDEAejHhj1wKgHRj0w6oFRD4x6YCABCyEF/GEGA+rAj6suUOYByX7/Qe2B0Tww6gFaZ2J08GXnTYaX9Tto4hixBg8GXg912nrg78cfDL8ff6CJB/59+jGaByg3kI+DKmoGxAOssgIMirvSGUSK7fE6Xm5NPNXqFxZqOl5udTwDq6wAg0iRAwMDAwPDm96DWB3PoS3BwKEtwcDAwMDwvHDjwMcAsuNhQKTIASUmkB2P3EyhNCZom4mRRpwYoXhQZuLfjz8wPApdiFK8vuk9wPCmD5GE/n76wfAoZCHDz6svUNo5gyIJoXsC3fHYPEENx1M1E8M8cd9tJt4KCeaJv2RUWnTJA8TUptRy/GhNPCRaozekGzG6mBpP60djYNQDI7ZH9vvxB4aPqy4OGg8wjs6RjXpg1AOjHhj1wKgHRj0w6oER7AEAEeV5RSJorpwAAAAASUVORK5CYII=" },
  doubaowork: { src: "data:image/png;base64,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" },
  shusheng: { src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAOEUlEQVR42r1aeXRV1bn/7X3OnZOQmxBIchMgQQYZhTIqPBFBIqJdMhSHVtEua7v6+t7z+bBQXQ7Y96oVlg+R9tliW7T2KYJ0vUoYghJFhjgwFGgQSEIIZL65Ge54ztn7e3+ce4+ZbkjQ9lvrrtysu/fZ+5t+33QAAJxzJGjlypXDiouL1zU2NpYLIXS6RpKSSAhJhiHJEJKElNf0HCGE3tjYWL579+7nV65cOSxxT+vOiS/5+flKcXHxOvqaJKUkwxBJmUr2W39p9+7dz+fn5yvW3Rlj8Pl8SmVl5UdERIZhxIQQupRSDFxaX0k5EtXpzPkGOvjZRTp6ooZq6tq6MDIQhUgphRBCNwwjRkRUWVn5kc/nUxhjYJxz7N2798UFCxY8oet62GazuXENJCWBc4Yr9e3Y9GYZ9h28gCsN7YhpBjhnSPU4MH7UEKxaNgXfWTwBAEAEMDawcxJ33L9//y8XLVr0U7ZixYq8bdu21QghNEVR7F/n8ns+Po8fP/M+rjS0w+O2w25TwDkDESCkRDRqIKYZWFY0Hr9edydSUxwAEdgAuUjcdcWKFfnKxo0bnywoKJhNRJJzrvTnAUQEwDQ/IQkKZzj4WTWW/+RtaJpAeprT8q34UnDO4LSrSPE4UHbyMs5WNGPpouvBOAMYw0BYICLBGGMZGRmC+f3+CxkZGSOJSDLG+FU3A9ZhCUaiMQPz7v8dvqxsRmqKA4Yh46bBuu00GbLbFNQ2dmDzs0vwg3umQQgJReEDYUAyxnhLS0sFT09PHx6XJu+P5BmA1vYo/IFw3IYZPjhShb9daII3zQWSFFczQdcFNM2AphvQDWmaWtxc0lOdePPPJ2AYsguM94cSd01PTx+ucs7V/nENSCJwAN99fDvSUhz408srQET4/NQVBIMxSEGQRHA5bUjx2OFyqFBVDpJATDcQjuhoD8Wg6wKMMVRcakFtUweG5Qwynz1AX+Ccq2oySROZdms5KhEUzvHEi/vw4ZFKKArHO7tOY+UdE9DaHsHUCbm4765JmDHJh8L8DHgHueBy2iyUMYRERzCGuqYgTp9rQGlZFUo+qUB7RwyU3c02B6INShhyEqkLKUFEsKkKfvXWp3j8F3uQ5XUjEjOQluLA4W2PIMVj2n2gLYLyiiZUVLegtqkdbe0xaLoA5wwpHjuGZnowIs+LcddlYdSITMQ0gbQUR9zkBuYHvTKQwOWW1gjaOqIoyPdaC784XYsZS19DepoTTocKBoa2YBSL5lyHsSMHo7j0PKouBxCO6qC4OTDOOjm8CbeA6cRDB6dg9tR83Dl/DO64ZTQ8LnsXdLsmBgwhoSocG14/hHWbSnHzzBG4ceowzJ02HKMLMlFadhHPvXIADf4gbCoHYwzhiI5ozIDLaYPToYBzDmZhTrfDOpmjrguEIiaz14/Mwr+umo0H7r6hS1y5Bg2YQWXJI39EadlF2FSOaMyA06GiIN+LBTeORIrbjq07jyMY0sAVZkqaMUhJ6MMae0ESWHvDUR2hiIZvL7gem59dgsFed7+ZsBhIbLhU24qbVm6BEGRJWQiJYFhDOKKb6OK0dcL6r0+cMXCFobkljMljs7HjV/fANzTNEmifezujDAB8/Fk1GpuD0DQDzYEwGpqDaO2IwpvmRHZWCuw25Ru9fOJsw5DIyvTg1LkG3P/YdoTCGohwVa2qnaVARPi/D85iUJoLk0YPReEwL8YWZuGGcTk4V9WMtetL4HbZLGf8pknXBQZ73Th8vAZPb/wQG9YWmakK66cPSEk4ebYeOVmpyM5K6bJw3n2v40R5PTxuO6Q0VcvjKJOAcAJAkixtJg9Apu9QJ+eWRJZgOGcIhXWUvPEgpk/0WflWnxpIbJwyLsf6X9MEuMLw9vuncOTEZQzJ8MCI43VMMyOrycxXEOx0qPEA1tWxGWNQuJn8hcIaYpqwzJAIcNgVeNx2Kz3RDYFNW4/ijfXL+oxvam+pMWPmQ1QbB2cM23efgcOmmvjOGQJtEeRlp2HJLWMwaexQZKa7EQxrOFvZjKPHa/BlZTN0Q8DltMFuMxPcBMMup4op43IwJw7NisJRUd2CA2VV+PyvV+BwqLDbFKR67DhwtAqXatswLDd5qpE0Eic21NS14abvbIGmG1AUjo5gDI/eOx2rH5mDIZmeHvtimoHDx2qwc185Dn1RjdrGDhARsrNSMX9WIZbfPh6zpuT1uAwR4b29f8PqF/ehPRiF22lHU0sIv37+TqxaOsWKUVfVgPVASYDCcKK8Di1tYWSmu9EcCONH903HS2sWWRkngbr4gcOu4pZZBbhlVgGiMQPVta0gSRjmS4fbaetUlMguibbCGZYVjUd+ziDc9eifIKUE5wxlJy5j1dIpSc2I95X3A8DZimZISdA0gRG+dDzzL/MhJZmOpTCoCoeicOuvmT8RhJBwOlSMKRiMsSOz4HbaIIS0HFWJr0/sZYxB0wVmTM7D91dMRaA9CqdDxfmLfvOiSfKkpAwkOL7S0A5F4QiGY1g8bzRSPfZ4ZsqSRliFM4sZKSnuzOal+4quisIhiXD3bePgcqjgjKE5EEY4optapgEwkICIto6Yaa+MYdpEHwaQLZjpAo/DLetPRDbjUWG+F4MzPBBSIhLVEYro3exiABoQ4qt02jc01UKo7shlCAnRzwBHZK43hOwmEPO5KR47Uj2OTtqj/sNodx9wOlTTZBQGh13ttWbgnIHHD+9Pq4QxBrWP8GomeoAkwGZToKr86rlQ71UZmXVu3JY1XfSskRlw5HgNnlxfgtKyi/GgRkkLJAAItEXw0m8/watvliES1bv8lgigMc0AiOB22jqhF+u/BqQkqArHxDFDzVrBkGhuCVk3kdKU/KlzDbjrB2+hLRjFq3/8FHt//wBmTcnvNR0mmM78o6f/gnd2nQIIuFDtx38/tdgSBsDMzDdqwBASI/LS4XSoSeMATxbE7DYFrR1RVNe2wuOyQTckKi8HLPNK5DvHT9chGI5huM+LmG7gs1NXumS3nbXFmXm54+V1yBmShsGZHpSdvGJF+IQLBdqjCIY0OOwKNF2gqiYAVeG9apb32mVjDCWHKjBz6Wt4asP+ePIFfFnl76FIExp5vNPAr1rXJvpChpAQQlqpRmc7qm/qQCiqwe2yY3fpeUy7+3+w4fVDZn7VjQneW4uw4lILHnh8Oxqag1j/syLcPKMAMc1AdVwDnfs4RjyiKgoHY4BhiH60BqUVxAxD9gCOusYOhMM6srNSsOmZO5CfnYb/WFeMN3aeAI8XWL0zEOduZ0k56uvasPGpxXj8+zfhJw/OBOcc9U1BBENaF5QZljsImi4QaAsjEtExIs/bu7sxs0fqdtrgHeSGPxCCPxBGdlaKlbkmOKht7IARjOL+uybjh/dNx47N9yI7dxC2bPsibm68bx/wt4ShOGyYOjEXhpCY863heGj5VJwor0ddU0eXAmjezBHYsLYIE0cNxS9WL8TieaNBRD1MicX9wKZybHp6MRbNHYXlt0/AC6sXWgsSvcGjJy5jzLgcPHrPNBhCYuTwDFw3PANN/hD0eDVoWVLnPrweHz5s2fY5IW8t/WHHMSIi0nRB4YhOq554j0qPVvWYBXyTpBuC/vm59+lkeR0RERlCkr81TLmzf0m3fu/31nwhQV0YSIyBqi4HyDv1P2nWstcophnmgwxpDS66j4sMIc3pSz+ZEvGRk+g2epJSkhY/j4is769sPULwraGXfvtJF0H3YCBxGSKin20oIfjW0MNrdlKgLdJzakL/GNq+5wylTf45jbr1ZWpoDsanO1+d3qOgSXQCIjEDD67egR1/PokJk3y4Z8lETBw9FMGIhtlT8lGQ5x1QA+pqAxLGGC7Xt2H/oQoM96WjwR/CXz44i3d2nUZmuhvvvroSN88Y0ePMXiuyRD8mpgms3/IJfvP257hU02J6miFw24LrUbzle6bTdWsCD5SIzNpCVTjufexdvP3uMcChAoaEzW3Dormj8PN/vxWTx2b3KrCkJWXnpMzfGsanf72C2vp2HCirwls7juPfHpmDl5+8vUtLcqAkJIHHs9v1Ww5h9X/twZ0LxmL+7EKkeOyYNiEXN8SbDEm13dcs2ByLdrX2YFijRQ9tJeSvpYfX7CR/a9jyCcMQJKTs0z8SY9gEihmGoGc2fkgofIpuWLKZahvbe503J5shw+/3X0iMMq92qKabqBBoi9CyH/8vIW8tTV6ymd7be6bHIYYw9+jxj2GIHqPVw8cuUdHDbxDy1tDs5b+hikstFvp0ZrK3sSsRUXNz8zll4cKFvoKCgtlSSiPZkC/RxFI4tyYwy4rGw+mxo7j0HLa+ewwHv7gE3ZDwprmQnuayKrHOH8aARn8I+w9X4rlXDmDNS/tw/qIfP3xgJn73wt3IGZJqZsEqj69nSZxe6owxdujQodevaczauel6+lwDXtl6FNv3nEGgKYi0TA/GjczCmMLByBmSCrfLBl2XaGoJ4UK1H2fON6GuthU2lw23zbkOjz10I269sXBAbfXOY1bGOceePXteWLhw4U8HOuju3PKrrAlg90fnUHq0CifP1qOuMYhQRDPbM4zB6VCQ6fVgTGEmbp5egMXzRmHaRF+PZlp/B90lJSUvFhUVrWGMMeTm5ioHDx78sKCg4J+EEBpjjCc+/cHwRFsyQeGIjgZ/EK3tUUSiOuw2BWkpDmRleuBNc/UYHCpXkXocIyQRSUVR7FVVVR/PnTt3fm1trbAyu7y8PGXXrl3PXmvEFFKS3ofjdXHwfq7rjYqLi9d1ednj7/G6jfWqTRyJDGHmPfIaXrkRQugNDQ1nkr1u8//lLcT9XA/WMwAAAABJRU5ErkJggg==" },
  qwenwork: { src: "data:image/png;base64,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" },
  wps: { src: "data:image/png;base64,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" },
};
/* @@LOGOS_END */

/**
 * Brand detection: first rule whose regex matches the model id/name wins; if none does, the
 * provider id/name is tested the same way (so `qwen3-max` on a SiliconFlow provider still gets
 * the Qwen logo, while the provider alone gets SiliconCloud).
 */
const BRAND_RULES = [
  ['deepseek', /deepseek|深度求索/i],
  ['qwen', /qwen|qwq|qvq|tongyi|通义|千问|dashscope|bailian|alibaba|aliyun|阿里/i],
  ['zhipu', /zhipu|glm|bigmodel|chatglm|智谱|清言/i],
  ['kimi', /kimi|moonshot|\bk2\b/i],
  ['gemini', /gemini/i],
  ['claude', /claude/i],
  ['anthropic', /anthropic/i],
  ['openai', /openai|gpt|chatgpt|\bo[1-9]\b|davinci|dall-?e|whisper|text-embedding|\bada\b|\bbabbage\b|\bcurie\b/i],
  ['codex', /codex/i],
  ['grok', /grok/i],
  ['xai', /(^|[^a-z])xai([^a-z]|$)/i],
  ['google', /google|gemma|\bpalm\b|vertex/i],
  ['doubao', /doubao|豆包|seed-?(?:oss|\d)/i],
  ['hunyuan', /hunyuan|tencent/i],
  ['spark', /spark|iflytek|讯飞/i],
  ['yi', /(^|[^a-z])yi[-.\s/]|lingyi|01-?ai|zeroone/i],
  ['baichuan', /baichuan/i],
  ['minimax', /minimax|\babab\b/i],
  ['stepfun', /step[-.\s]?\d|stepfun|阶跃/i],
  ['meta', /llama|meta-?ai|(^|[^a-z])meta([^a-z]|$)/i],
  ['mistral', /mistral|mixtral|codestral|magistral|pixtral/i],
  ['nova', /amazon-?nova|(^|[^a-z])nova([^a-z]|$)/i],
  ['perplexity', /perplexity|\bsonar\b/i],
  ['openrouter', /openrouter/i],
  ['ollama', /ollama/i],
  ['siliconcloud', /siliconflow|siliconcloud/i],
  ['volcengine', /volcengine|火山/i],
  ['wenxin', /wenxin|ernie|baidu|文心/i],
  ['yuanbao', /yuanbao/i],
  ['internlm', /internlm/i],
  ['qingyan', /qingyan/i],
  ['copilot', /copilot/i],
  ['microsoft', /microsoft|phi-?\d/i],
  ['azure', /azure/i],
];

/**
 * Provider/app brands take precedence over generic provider-name detection, but not over a
 * recognized model id. This keeps model marks inside the cells while replacing the colored
 * squares in provider labels and the legend with the corresponding app icon.
 */
const PROVIDER_BRAND_RULES = [
  ['raccoon', /raccoon|小浣熊|(^|[^a-z0-9])sn([^a-z0-9]|$)/i],
  ['workbuddy', /work[-\s]*buddy/i],
  ['autoclaw', /auto[-\s]*claw/i],
  ['qoder', /qoder/i],
  ['zcode', /z[-\s]*code/i],
  ['codearts', /code[-\s]*arts/i],
  ['trae', /(^|[^a-z0-9])trae([^a-z0-9]|$)/i],
  ['doubaowork', /doubao[-\s]*work|豆包工作/i],
  ['shusheng', /shusheng|intern[-\s]*inkstone|inkstone|书生|端砚|墨石/i],
  ['qwenwork', /qwen[-\s]*work|千问办公/i],
  ['wps', /wps|灵犀/i],
];

function brandTextOf(model, group) {
  const parts = [];
  const modelId = model && (model.id || (typeof model === 'string' ? model : ''));
  const modelName = model && model.name;
  const groupId = group && (group.id || (typeof group === 'string' ? group : ''));
  const groupName = group && group.name;
  if (modelId) parts.push(String(modelId));
  if (modelName) parts.push(String(modelName));
  const modelText = parts.join(' ');
  for (const rule of BRAND_RULES) if (rule[1].test(modelText)) return rule[0];
  const groupText = [groupId, groupName].filter(Boolean).join(' ');
  if (groupText) {
    for (const rule of BRAND_RULES) if (rule[1].test(groupText)) return rule[0];
  }
  return null;
}

/** App icon for a provider group, falling back to the generic provider brand. */
function providerBrandOf(group) {
  const groupId = group && (group.id || (typeof group === 'string' ? group : ''));
  const groupName = group && group.name;
  const groupText = [groupId, groupName].filter(Boolean).join(' ');
  for (const rule of PROVIDER_BRAND_RULES) {
    if (rule[1].test(groupText) && LOGOS[rule[0]]) return rule[0];
  }
  const key = brandTextOf(null, group);
  return key && LOGOS[key] ? key : null;
}

/** Model brand first; unknown models inherit their provider's app icon instead of a symbol. */
function brandOf(model, group) {
  const key = brandTextOf(model, null);
  if (key && LOGOS[key]) return key;
  return providerBrandOf(group);
}

const EMPTY_STATE = Object.freeze({
  current: null, retainedEffort: undefined, routable: null, groups: Object.freeze([]),
  failures: Object.freeze([]), status: 'idle', pending: null, error: null,
});

function idOf(value) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'object') return value.id;
  return value;
}

function routeKey(provider, model) {
  return String(idOf(provider)) + '/' + String(idOf(model));
}

/** Exact credits show ×0.18; sibling-owner or price-derived values show ≈×0.18. */
function formatRatio(value) {
  if (value === null || value === undefined || value === '') return '';
  const text = String(value);
  return text.charAt(0) === '~' ? '≈×' + text.slice(1) : '×' + text;
}

function isEstimatedRatio(value) {
  return typeof value === 'string' && value.charAt(0) === '~';
}

function ratioHint(t, value) {
  if (!value) return '';
  const label = isEstimatedRatio(value) ? 'ratio.estimated' : 'ratio.title';
  return t(label, { value: isEstimatedRatio(value) ? String(value).slice(1) : value });
}

function interpolate(text, params) {
  if (!params) return text;
  return String(text).replace(/\{(\w+)\}/g, (match, name) => (Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match));
}

function translate(lang, key, params) {
  const table = DICT[lang] || DICT.en;
  return interpolate((table && table[key]) || DICT.en[key] || DICT.zh[key] || key, params);
}

/** Dark theme guess from the body background luminance (theme tokens set it). */
function detectDark() {
  try {
    const bg = window.getComputedStyle(document.body).backgroundColor;
    const match = /rgba?\(([^)]+)\)/.exec(bg);
    if (match) {
      const parts = match[1].split(',').map((part) => parseFloat(part));
      if (parts.length >= 3 && parts.every((part) => !Number.isNaN(part))) {
        const luminance = (0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]) / 255;
        return luminance < 0.5;
      }
    }
  } catch (error) { /* fall through */ }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (error) {
    return false;
  }
}

/** Escalation order of the reasoning levels DSH adapters can advertise (pi-ai THINKING_LEVELS + DeepSeek). */
const EFFORT_ORDER = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'extra', 'ultra'];

function effortDescriptionKey(effort, index, count) {
  const id = String((effort && effort.id) || '').toLowerCase();
  if (id === 'off') return 'effort.desc.off';
  if (id === 'minimal') return 'effort.desc.minimal';
  if (id === 'low') return 'effort.desc.low';
  if (id === 'medium') return 'effort.desc.medium';
  if (id === 'high') return 'effort.desc.high';
  if (id === 'xhigh') return 'effort.desc.xhigh';
  if (id === 'max' || id === 'extra' || id === 'ultra') return 'effort.desc.extra';
  if (count <= 1) return 'effort.desc.standard';
  if (count === 2) return index === 0 ? 'effort.desc.fast' : 'effort.desc.deep';
  const keys = ['effort.desc.low', 'effort.desc.medium', 'effort.desc.high', 'effort.desc.extra'];
  return keys[Math.min(index, keys.length - 1)];
}

/** Signal-bar level: known ids use their rank in EFFORT_ORDER, unknown ids fall back to list position. */
function effortLevel(effort, index, efforts) {
  const id = String((effort && effort.id) || '').toLowerCase();
  const rank = EFFORT_ORDER.indexOf(id);
  if (rank < 0) return index;
  // Scale the rank onto the number of bars actually shown so "max" always fills them.
  const maxRank = Math.max(rank, ...efforts.map((e) => EFFORT_ORDER.indexOf(String(e.id || '').toLowerCase())).filter((r) => r >= 0));
  if (maxRank <= 0) return 0;
  return Math.round((rank / maxRank) * (efforts.length - 1));
}

/** Semantic ink tone for the reasoning label beside the current model name. */
function effortTone(effortId, efforts) {
  const id = String(effortId || '').trim().toLowerCase();
  const known = {
    off: 'off', none: 'off', disabled: 'off', zero: 'off',
    minimal: 'minimal', min: 'minimal', tiny: 'minimal',
    low: 'low', light: 'low', fast: 'low', quick: 'low',
    medium: 'medium', mid: 'medium', balanced: 'medium', auto: 'medium',
    default: 'medium', normal: 'medium', standard: 'medium',
    high: 'high', heavy: 'high', strong: 'high',
    xhigh: 'xhigh', 'extra-high': 'xhigh', extra_high: 'xhigh', extended: 'xhigh',
    max: 'max', maximum: 'max', ultra: 'max', deep: 'max', extra: 'max',
  };
  if (known[id]) return known[id];
  // Provider-specific ids fall back to their position in the offered level list.
  const list = Array.isArray(efforts) ? efforts : [];
  const index = list.findIndex((effort) => String(effort && effort.id || '').trim().toLowerCase() === id);
  if (index >= 0 && list.length >= 2) {
    const tones = ['low', 'medium', 'high', 'xhigh', 'max'];
    return tones[Math.round((index / (list.length - 1)) * (tones.length - 1))];
  }
  return 'medium';
}

export function createPeriodicModelTable(React, ReactDOM) {
  const h = React.createElement;
  function IconAtom(props) {
  return h('svg', { viewBox: '0 0 16 16', className: props.className, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: '1.3' },
    h('circle', { cx: '8', cy: '8', r: '1.6', fill: 'currentColor', stroke: 'none' }),
    h('ellipse', { cx: '8', cy: '8', rx: '6.5', ry: '2.6' }),
    h('ellipse', { cx: '8', cy: '8', rx: '6.5', ry: '2.6', transform: 'rotate(60 8 8)' }),
    h('ellipse', { cx: '8', cy: '8', rx: '6.5', ry: '2.6', transform: 'rotate(120 8 8)' }));
}

/** Brand mark: lobe-icons SVG markup, or an inline raster app icon (`src`). */
function BrandLogo(props) {
  const entry = LOGOS[props.brand];
  if (!entry) return null;
  const className = props.className || 'mpt-logo';
  if (entry.src) {
    return h('img', {
      src: entry.src, className, alt: '', 'aria-hidden': 'true', draggable: 'false',
    });
  }
  return h('svg', {
    viewBox: '0 0 24 24', className, 'aria-hidden': 'true', focusable: 'false',
    fill: entry.fill || undefined, fillRule: entry.fillRule || undefined,
    dangerouslySetInnerHTML: { __html: entry.body },
  });
}

function IconChevron(props) {
  return h('svg', { viewBox: '0 0 12 12', className: props.className, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: '1.4', strokeLinecap: 'round', strokeLinejoin: 'round' },
    h('path', { d: 'M2.5 4.5 6 8l3.5-3.5' }));
}

function IconSearch(props) {
  return h('svg', { viewBox: '0 0 16 16', className: props.className, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round' },
    h('circle', { cx: '7', cy: '7', r: '4.5' }),
    h('path', { d: 'M10.5 10.5 14 14' }));
}

  function ModelPeriodicTable(props) {
  const { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } = React;
  const directory = props.directory;
  const select = props.select;
  const load = props.load;
  const locked = Boolean(props.locked);
  const t = useCallback((key, params) => {
    if (typeof props.t === 'function') {
      const text = props.t(key, params);
      if (typeof text === 'string' && text && text !== key) return text;
    }
    let lang = 'zh';
    try { lang = String(typeof props.getLocale === 'function' ? props.getLocale() : 'zh'); } catch (error) { /* keep zh */ }
    return translate(lang, key, params);
  }, [props.t, props.getLocale]);
  const subscribeFacet = useCallback((listener) => (
    props.controller && typeof props.controller.subscribe === 'function'
      ? props.controller.subscribe(listener)
      : () => {}
  ), [props.controller]);
  const facetActive = useSyncExternalStore(
    subscribeFacet,
    () => Boolean(props.controller && typeof props.controller.isFacetActive === 'function' && props.controller.isFacetActive()),
    () => false,
  );

  const state = useSyncExternalStore(
    (listener) => (directory ? directory.subscribe(listener) : () => {}),
    () => (directory ? directory.getSnapshot() : EMPTY_STATE),
    () => EMPTY_STATE,
  );

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const popRef = useRef(null);
  const gridRef = useRef(null);
  const searchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [position, setPosition] = useState(null);
  const [query, setQuery] = useState('');
  // undefined follows the session's current model; null means the detail panel was collapsed.
  const [pickedKey, setPickedKey] = useState(undefined);
  // Billing multipliers per provider, fetched from the Host route on first open.
  const [ratioMap, setRatioMap] = useState(null);
  const ratioRequest = useRef(false);
  const [actionError, setActionError] = useState(null);
  // Failures reported by child options (e.g. the Agent Teams toggle) surface as a strip in the popover.
  const [optionError, setOptionError] = useState(null);
  // Plugin-owned detail pane opened from the options slot (e.g. Agent Teams settings).
  const [activePane, setActivePane] = useState(null);
  const renderSlot = typeof props.renderSlot === 'function' ? props.renderSlot : null;

  useEffect(() => { if (typeof load === 'function') load(); }, [load]);

  // 倍率优先取本提供方中转的 /v1/models `credits`；缺失时由 Host 依次用
  // 同模型中转其他提供方、公开价格库折算补上，并以 ~ 标记为参考值。
  useEffect(() => {
    if (!open || ratioMap !== null || ratioRequest.current) return undefined;
    ratioRequest.current = true;
    let cancelled = false;
    fetch('api/model-ratios', { headers: { accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (cancelled || !body || body.ok === false) return;
        const map = {};
        const providers = body.providers && typeof body.providers === 'object' ? body.providers : {};
        Object.keys(providers).forEach((providerId) => {
          const ratios = providers[providerId] && providers[providerId].ratios;
          if (!ratios || typeof ratios !== 'object') return;
          Object.keys(ratios).forEach((modelId) => {
            if (ratios[modelId]) map[String(providerId) + '/' + String(modelId)] = String(ratios[modelId]);
          });
        });
        setRatioMap(map);
      })
      .catch(() => { /* 静默降级：没有倍率数据时只是不显示角标 */ })
      .finally(() => { ratioRequest.current = false; });
    return () => { cancelled = true; };
  }, [open, ratioMap]);

  const groups = Array.isArray(state && state.groups) ? state.groups : [];
  const current = (state && state.current) || null;
  const currentKey = current ? routeKey(current.provider, current.model) : null;
  const busy = Boolean(state && (state.pending !== null && state.pending !== undefined || state.status === 'selecting'));
  const disabled = locked || busy;

  /** Flat element list in catalog order; providers become "element series" with a hue. */
  const elements = useMemo(() => {
    const list = [];
    let number = 0;
    groups.forEach((group, groupIndex) => {
      const hue = HUES[groupIndex % HUES.length];
      const models = Array.isArray(group && group.models) ? group.models : [];
      models.forEach((model) => {
        number += 1;
        const symbol = symbolOf(model);
        const brand = brandOf(model, group);
        list.push({
          key: routeKey(group.id, model.id), number, hue, group, model, symbol, brand,
          name: String(model.name || model.id),
          description: typeof model.description === 'string' ? model.description : '',
          ratio: ratioMap ? ratioMap[routeKey(group.id, model.id)] || null : null,
          searchText: (String(model.name || '') + ' ' + String(model.id || '') + ' ' + String(group.name || '') + ' ' + symbol + ' ' + number).toLowerCase(),
        });
      });
    });
    return list;
  }, [groups, ratioMap]);

  const groupViews = useMemo(() => {
    const byGroup = new Map();
    elements.forEach((element) => {
      if (!byGroup.has(element.group)) byGroup.set(element.group, []);
      byGroup.get(element.group).push(element);
    });
    return groups.map((group, index) => ({ group, hue: HUES[index % HUES.length], brand: brandOf(null, group), items: byGroup.get(group) || [] }));
  }, [elements, groups]);

  const currentIsListed = Boolean(currentKey && elements.some((element) => element.key === currentKey));
  const autoPickedKey = currentIsListed ? currentKey : (elements.length > 0 ? elements[0].key : null);
  const effectivePickedKey = pickedKey === undefined ? autoPickedKey : pickedKey;
  const picked = effectivePickedKey ? elements.find((element) => element.key === effectivePickedKey) || null : null;
  const pickedIsCurrent = Boolean(picked && picked.key === currentKey);

  const efforts = useMemo(() => {
    const reasoning = picked && picked.model && picked.model.reasoning;
    return reasoning && Array.isArray(reasoning.efforts) ? reasoning.efforts : [];
  }, [picked]);
  const pickedDefaultEffort = (picked && picked.model && picked.model.reasoning && picked.model.reasoning.defaultEffort) || undefined;

  const currentModel = useMemo(() => {
    if (!current) return null;
    for (const element of elements) if (element.key === currentKey) return element;
    return null;
  }, [elements, current, currentKey]);

  const currentReasoning = currentModel ? currentModel.model.reasoning : null;
  const currentEfforts = currentReasoning && Array.isArray(currentReasoning.efforts) ? currentReasoning.efforts : [];
  const effectiveEffort = (current && current.reasoningEffort) || (currentReasoning && currentReasoning.defaultEffort) || undefined;
  const effortLabel = currentEfforts.length > 0 && effectiveEffort
    ? (currentEfforts.find((effort) => effort.id === effectiveEffort) || {}).name || t('effort.providerDefault')
    : null;
  const effortToneName = effortLabel ? effortTone(effectiveEffort, currentEfforts) : null;
  const activeEffort = pickedIsCurrent ? effectiveEffort : pickedDefaultEffort;
  const triggerLabel = current && current.model
    ? (currentModel ? currentModel.name : String(idOf(current.model)))
    : (loadingLabel(state) ? t('trigger.loading') : t('trigger.fallback'));
  const loading = Boolean(state && (state.status === 'loading' || state.status === 'idle')) && elements.length === 0;
  const triggerBrand = currentModel ? currentModel.brand : (current ? brandOf(current.model, current.provider) : null);
  // Column count follows the popover width so each tile keeps room for a model label.
  const cols = position ? Math.max(4, Math.floor((position.width - 24) / CELL_MIN_WIDTH)) : COLUMNS;

  /** Quick row: current model, then the first model of every provider, deduplicated. */
  const favorites = useMemo(() => {
    const seen = new Set();
    const list = [];
    const push = (element) => {
      if (!element || seen.has(element.key)) return;
      seen.add(element.key);
      list.push(element);
    };
    push(currentModel);
    groupViews.forEach((view) => push(view.items[0]));
    return list.slice(0, 8);
  }, [currentModel, groupViews]);

  const normalizedQuery = query.trim().toLowerCase();
  const matches = (element) => !normalizedQuery || element.searchText.indexOf(normalizedQuery) >= 0;
  const visibleCount = normalizedQuery ? elements.filter(matches).length : elements.length;

  /* ---- popover placement ------------------------------------------- */
  const layout = useCallback(() => {
    const node = triggerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    // clientWidth/Height exclude classic scrollbars; innerWidth would let the popover slide under them.
    const doc = document.documentElement;
    const viewportWidth = (doc && doc.clientWidth) || window.innerWidth;
    const viewportHeight = (doc && doc.clientHeight) || window.innerHeight;
    const width = Math.max(POP_MIN_WIDTH, Math.min(POP_MAX_WIDTH, viewportWidth - POP_MARGIN * 2));
    // Right-align the popover with the trigger's right edge (it grows leftwards over the
    // composer card), so it never hugs the window border. Fall back to the viewport clamp
    // when the trigger sits too far left for that.
    let left = rect.right - width;
    if (left < POP_MARGIN) left = Math.min(rect.left, viewportWidth - width - POP_MARGIN);
    left = Math.max(POP_MARGIN, Math.min(left, viewportWidth - width - POP_MARGIN));
    const above = rect.top - POP_MARGIN;
    const below = viewportHeight - rect.bottom - POP_MARGIN;
    const next = { width, left };
    // Prefer above the trigger; flip below when there is clearly more room there.
    if (above < 240 && below > above) {
      next.top = rect.bottom + 8;
      next.maxHeight = Math.max(160, Math.min(POP_MAX_HEIGHT, below - 8));
    } else {
      next.bottom = viewportHeight - rect.top + 8;
      next.maxHeight = Math.max(160, Math.min(POP_MAX_HEIGHT, above - 8));
    }
    setPosition(next);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActionError(null);
    setOptionError(null);
    setActivePane(null);
  }, []);

  const show = useCallback(() => {
    setDark(detectDark());
    setActionError(null);
    setOptionError(null);
    setPickedKey(undefined); // open on the current model, without an extra click
    setActivePane(null);
    setQuery('');
    layout();
    setOpen(true);
    if (typeof load === 'function') load();
  }, [layout, load]);

  /** Return from a plugin-owned detail pane to the root menu, restoring focus to its row. */
  const closePane = useCallback(() => {
    const key = activePane ? activePane.key : null;
    setActivePane(null);
    window.setTimeout(() => {
      const button = popRef.current ? popRef.current.querySelector('[data-model-menu-pane="' + key + '"]') : null;
      if (button) button.focus();
    }, 0);
  }, [activePane]);

  useEffect(() => {
    if (!open) return undefined;
    const relayout = () => layout();
    window.addEventListener('resize', relayout);
    window.addEventListener('scroll', relayout, true);
    return () => {
      window.removeEventListener('resize', relayout);
      window.removeEventListener('scroll', relayout, true);
    };
  }, [open, layout]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => { if (searchRef.current) searchRef.current.focus(); }, 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  /* ---- outside click / escape -------------------------------------- */
  const onPointerDown = useCallback((event) => {
    if (!open) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (popRef.current && popRef.current.contains(target)) return;
    if (rootRef.current && rootRef.current.contains(target)) return;
    close();
  }, [open, close]);
  useEffect(() => {
    if (!open) return undefined;
    document.addEventListener('mousedown', onPointerDown, true);
    return () => document.removeEventListener('mousedown', onPointerDown, true);
  }, [open, onPointerDown]);

  const onKeyDown = (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    if (normalizedQuery) { setQuery(''); return; }
    if (activePane) { closePane(); return; }
    if (effectivePickedKey) { setPickedKey(null); return; }
    close();
    if (triggerRef.current) triggerRef.current.focus();
  };

  /* ---- selection ---------------------------------------------------- */
  const settle = (result) => {
    if (result === undefined || result === null) return;
    if (result.ok) { close(); return; }
    const error = result.error || {};
    const code = typeof error.code === 'string' ? error.code : '';
    const message = typeof error.message === 'string' ? error.message : '';
    setActionError(code === 'session/writer-held' ? t('error.sessionInUse') : t('error.action', { message }));
  };

  const applySelection = (selection) => {
    if (typeof select !== 'function') return;
    setActionError(null);
    if (triggerRef.current) triggerRef.current.focus();
    let result;
    try { result = select(selection); } catch (error) { setActionError(t('error.action', { message: error instanceof Error ? error.message : String(error) })); return; }
    Promise.resolve(result).then(settle, (error) => setActionError(t('error.action', { message: error instanceof Error ? error.message : String(error) })));
  };

  /** Apply `element` with an effort id; omitting it uses the model default. */
  const applyElement = (element, effortId) => {
    if (!element || disabled) return;
    const wants = effortId || undefined;
    if (element.key === currentKey && wants === (effectiveEffort || undefined)) { close(); return; }
    const selection = { provider: idOf(element.group.id), model: idOf(element.model.id) };
    if (wants) selection.reasoningEffort = wants;
    applySelection(selection);
  };

  /* ---- keyboard navigation on the grid ------------------------------ */
  const onGridKeyDown = (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (keys.indexOf(event.key) < 0) return;
    const grid = gridRef.current;
    if (!grid) return;
    const nodes = Array.from(grid.querySelectorAll('button.mpt-cell:not([data-dim="true"])'));
    const index = nodes.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    // Columns actually rendered in the first row (the grid is width-responsive).
    const cols = (() => {
      const all = Array.from(grid.querySelectorAll('button.mpt-cell'));
      if (all.length === 0) return 1;
      const top = all[0].offsetTop;
      let n = 0;
      for (const node of all) { if (node.offsetTop !== top) break; n += 1; }
      return Math.max(1, n);
    })();
    let next = index;
    if (event.key === 'ArrowRight') next = index + 1;
    else if (event.key === 'ArrowLeft') next = index - 1;
    else if (event.key === 'ArrowDown') next = index + cols;
    else if (event.key === 'ArrowUp') next = index - cols;
    else if (event.key === 'Home') next = 0;
    else next = nodes.length - 1;
    const target = nodes[Math.max(0, Math.min(nodes.length - 1, next))];
    if (target) target.focus();
  };

  /* ---- render ------------------------------------------------------- */
  if (props.available === false) return null;

  // 与 Prism 原生触发器保持一致：Facet 激活时复用它的切工水晶胶囊；
  // 切回宿主配色后回退到周期表自己的品牌图标 + 名称 + 档位。
  const crystalTrigger = facetActive && typeof props.CrystalModelLabel === 'function' && currentModel && currentModel.model;
  const trigger = h('button', {
    type: 'button', className: 'mpt-trigger', ref: triggerRef, disabled: disabled,
    'aria-haspopup': 'dialog', 'aria-expanded': open ? 'true' : 'false', 'aria-busy': busy ? 'true' : 'false',
    'aria-label': effortLabel ? t('trigger.ariaEffort', { model: triggerLabel, effort: effortLabel }) : t('trigger.aria', { model: triggerLabel }),
    title: effortLabel ? triggerLabel + ' · ' + effortLabel : triggerLabel,
    onClick: () => { if (open) close(); else show(); },
  },
    crystalTrigger
      ? [
          h(props.CrystalModelLabel, {
            key: 'crystal', model: currentModel.model, placement: 'trigger', sessionId: props.sessionId,
            ctx: props.ctx, controller: props.controller,
          }),
          effortLabel ? h('span', { key: 'effort', className: 'mpt-trigger-effort', 'data-level': effortToneName }, effortLabel) : null,
        ]
      : [
          h(triggerBrand ? BrandLogo : IconAtom, {
            key: 'icon', className: 'mpt-trigger-icon', brand: triggerBrand || undefined,
          }),
          h('span', { key: 'name', className: 'mpt-trigger-name' }, triggerLabel),
          effortLabel ? h('span', { key: 'effort', className: 'mpt-trigger-effort', 'data-level': effortToneName }, effortLabel) : null,
        ],
    h(IconChevron, { className: 'mpt-trigger-chevron' }),
  );

  let popover = null;
  if (open && position) {
    const style = { left: position.left + 'px', width: position.width + 'px', maxHeight: position.maxHeight + 'px' };
    if (position.top !== undefined) style.top = position.top + 'px'; else style.bottom = position.bottom + 'px';

    const headerElement = picked || currentModel || elements[0] || null;
    const headerHue = headerElement ? headerElement.hue : HUES[0];
    const headerReasoning = headerElement && headerElement.model.reasoning;
    const headerEfforts = headerReasoning && Array.isArray(headerReasoning.efforts) ? headerReasoning.efforts : [];

    const chips = favorites.map((element) => h('button', {
      key: element.key, type: 'button', className: 'mpt-chip', disabled: disabled,
      style: { '--mpt-hue': String(element.hue) }, 'data-current': element.key === currentKey ? 'true' : 'false',
      title: element.name, onClick: () => setPickedKey(element.key),
    },
      element.brand ? h(BrandLogo, { className: 'mpt-chip-logo', brand: element.brand }) : h('span', { className: 'mpt-chip-sym' }, element.number + ' ' + element.symbol),
      h('span', { className: 'mpt-chip-name' }, element.name),
    ));

    const gridChildren = [];
    groupViews.forEach((view) => {
      if (view.items.length === 0) return;
      gridChildren.push(h('div', { key: view.group.id + ':label', className: 'mpt-group-label', style: { '--mpt-hue': String(view.hue) } },
        view.brand ? h(BrandLogo, { className: 'mpt-group-logo', brand: view.brand }) : h('i', { className: 'mpt-group-dot' }),
        h('span', { className: 'mpt-group-name' }, view.group.name),
        h('span', { className: 'mpt-group-count' }, t('table.groupModels', { n: view.items.length })),
      ));
      view.items.forEach((element) => {
        const isCurrent = element.key === currentKey;
        const isPicked = element.key === effectivePickedKey;
        const dim = Boolean(normalizedQuery && !matches(element));
        const ratioText = element.ratio ? formatRatio(element.ratio) : '';
        const ratioHintText = element.ratio ? ratioHint(t, element.ratio) : '';
        gridChildren.push(h('button', {
          key: element.key, type: 'button', className: 'mpt-cell', disabled: disabled,
          style: { '--mpt-hue': String(element.hue) },
          'data-current': isCurrent ? 'true' : 'false', 'data-picked': isPicked ? 'true' : 'false', 'data-dim': dim ? 'true' : 'false',
          'aria-pressed': isCurrent ? 'true' : 'false',
          'aria-label': element.name + ' · ' + element.group.name + ' #' + element.number + (ratioHintText ? ' · ' + ratioHintText : '') + (isCurrent ? ', ' + t('panel.current') : ''),
          title: element.name + ' · ' + element.group.name + ' · #' + element.number + (ratioHintText ? ' · ' + ratioHintText : ''),
          onClick: () => (isPicked ? applyElement(element, activeEffort) : setPickedKey(element.key)),
        },
          h('span', { className: 'mpt-cell-name' }, element.name),
          element.brand ? h(BrandLogo, { className: 'mpt-cell-logo', brand: element.brand }) : h('span', { className: 'mpt-cell-sym' }, element.symbol),
          h('span', {
            className: 'mpt-cell-ratio',
            'data-ratio': element.ratio ? 'true' : 'false',
            'data-estimated': isEstimatedRatio(element.ratio) ? 'true' : 'false',
          }, ratioText),
        ));
      });
    });

    let panel = null;
    if (picked) {
      const panelChildren = [
        h('div', { key: 'head', className: 'mpt-panel-head' },
          picked.brand
            ? h(BrandLogo, { className: 'mpt-panel-logo', brand: picked.brand })
            : h('span', { className: 'mpt-panel-symbol' }, picked.symbol),
          h('div', { className: 'mpt-panel-main' },
            h('div', { className: 'mpt-panel-title', title: picked.name }, picked.name),
            pickedIsCurrent ? h('div', { className: 'mpt-panel-status' }, t('panel.current')) : null),
          h('button', { key: 'close', type: 'button', className: 'mpt-panel-close', 'aria-label': t('panel.close'), onClick: () => setPickedKey(null) }, '×')),
      ];
      if (picked.ratio) {
        panelChildren.push(h('div', {
          key: 'ratio', className: 'mpt-panel-ratio', title: ratioHint(t, picked.ratio),
        },
          h('span', { className: 'mpt-panel-ratio-label' }, t('panel.ratio')),
          h('span', {
            className: 'mpt-panel-ratio-value',
            'data-estimated': isEstimatedRatio(picked.ratio) ? 'true' : 'false',
          }, formatRatio(picked.ratio))));
      }
      if (efforts.length > 0) {
        panelChildren.push(h(props.EffortSlider, {
          key: 'effort:' + picked.key + ':' + efforts.map((effort) => effort.id).join('|'),
          ctx: props.ctx,
          sessionId: props.sessionId,
          target: {
            provider: idOf(picked.group.id),
            model: idOf(picked.model.id),
            reasoning: picked.model.reasoning,
            savedEffort: activeEffort,
            isCurrent: pickedIsCurrent,
          },
          locked: disabled,
          // Prism's starfield slider owns its own localization keys (effort.*).
          t: typeof props.prismT === 'function' ? props.prismT : t,
          reportFailure: (message) => setActionError(t('error.action', {
            message: typeof message === 'string' ? message : (message && message.message) || String(message || ''),
          })),
          onApplied: close,
        }));
        // 只有单一档位（例如某提供方隐藏 off 后）时 Prism 滑轨是只读的，仍需能选择该模型。
        if (!pickedIsCurrent) {
          panelChildren.push(h('button', { key: 'use', type: 'button', className: 'mpt-use', disabled, onClick: () => applyElement(picked, pickedDefaultEffort) }, t('panel.use')));
        }
      } else {
        panelChildren.push(h('button', { key: 'use', type: 'button', className: 'mpt-use', disabled: disabled, onClick: () => applyElement(picked, pickedDefaultEffort) }, t('panel.use')));
      }
      if (busy) panelChildren.push(h('div', { key: 'busy', className: 'mpt-hint' }, t('status.selecting')));
      if (actionError) panelChildren.push(h('div', { key: 'error', className: 'mpt-error', role: 'alert' }, actionError));
      panel = h('div', { className: 'mpt-panel', style: { '--mpt-hue': String(picked.hue) }, role: 'group', 'aria-label': picked.name }, panelChildren);
    }

    const failures = (state && Array.isArray(state.failures)) ? state.failures : [];
    // Owner props shared by the model-menu options entries and their detail panes.
    const menuControls = {
      locked: disabled,
      // 让 Prism 自带的菜单行滑轨在周期表弹窗里隐身；本文件直接渲染的唯一实例负责星空滑轨交互。
      periodicHost: true,
      dismiss: () => { close(); if (triggerRef.current) triggerRef.current.focus(); },
      reportFailure: (message) => setOptionError(String(message)),
    };
    const openPane = (pane) => {
      if (!pane || typeof pane.key !== 'string') return;
      setActivePane({ key: pane.key, title: typeof pane.title === 'string' && pane.title ? pane.title : pane.key });
    };
    const paneView = activePane && renderSlot
      ? h('div', { className: 'mpt-pane', style: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px' } },
          h('button', {
            type: 'button', className: 'mpt-pane-back',
            style: { alignSelf: 'flex-start', background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '12px', padding: '2px 0', opacity: 0.75 },
            onClick: closePane,
          }, '← ' + (activePane.title || activePane.key)),
          renderSlot('conversation.input.model.pane', menuControls, { entryKey: activePane.key }))
      : null;
    popover = ReactDOM.createPortal(
      h('div', {
        className: 'mpt-pop', ref: popRef, style: style, 'data-mpt-theme': dark ? 'dark' : 'light',
        role: 'dialog', 'aria-label': t('menu.aria'), onKeyDown: onKeyDown,
      },
        h('div', { className: 'mpt-head', style: { '--mpt-hue': String(headerHue) } },
          h('div', { className: 'mpt-element', 'aria-hidden': 'true' },
            h('span', { className: 'mpt-element-num' }, headerElement ? headerElement.number : '–'),
            headerElement && headerElement.brand
              ? h(BrandLogo, { className: 'mpt-element-logo', brand: headerElement.brand })
              : h('span', { className: 'mpt-element-sym' }, headerElement ? headerElement.symbol : '?')),
          h('div', { className: 'mpt-head-text' },
            h('div', { className: 'mpt-title' },
              h('span', { className: 'mpt-title-name' }, headerElement ? headerElement.name : t('trigger.fallback')),
              headerElement ? h('span', { className: 'mpt-provider-tag' }, headerElement.group.name) : null),
            h('div', { className: 'mpt-sub' },
              headerElement ? h('span', { key: 'serial' }, t('table.serial', { n: headerElement.number })) : null,
              headerElement && headerEfforts.length > 0 ? h('span', { key: 'efforts' }, '· ' + t('panel.effort') + ': ' + headerEfforts.length) : null),
            h('div', { className: 'mpt-desc' }, headerElement ? (headerElement.description || t('table.noDescription')) : '')),
          h('div', { className: 'mpt-search' },
            h(IconSearch, { className: 'mpt-search-icon' }),
            h('input', {
              ref: searchRef, type: 'text', value: query, placeholder: t('search.placeholder'), 'aria-label': t('search.placeholder'),
              onChange: (event) => setQuery(event.target.value),
            }),
            query ? h('button', { type: 'button', className: 'mpt-search-clear', 'aria-label': t('search.clear'), onClick: () => setQuery('') }, '×') : null)),
        activePane ? paneView : null,
        activePane ? null : h('div', { className: 'mpt-quick' },
          h('span', { className: 'mpt-quick-label' }, t('table.favorites')),
          chips),
        activePane ? null : h('div', { className: 'mpt-body' },
          loading ? h('div', { className: 'mpt-status' }, t('table.loading'))
            : elements.length === 0 ? h('div', { className: 'mpt-status' }, t('table.empty'))
              : visibleCount === 0 ? h('div', { className: 'mpt-status' }, t('search.empty'))
                : h('div', { className: 'mpt-grid', ref: gridRef, style: { '--mpt-cols': String(cols) }, role: 'grid', onKeyDown: onGridKeyDown }, gridChildren)),
        activePane ? null : panel,
        // Child options contributed by other plugins (Agent Teams "团队模式" switch, …).
        activePane || !renderSlot ? null : h('div', { className: 'mpt-options' }, renderSlot('conversation.input.model.options', {
          ...menuControls,
          openPane,
        })),
        optionError ? h('div', { className: 'mpt-error', role: 'alert' }, optionError) : null,
        state && state.error && !actionError ? h('div', { className: 'mpt-error', role: 'alert' }, t('error.action', { message: state.error })) : null,
        failures.map((failure) => h('div', { key: failure.id, className: 'mpt-warn' }, t('warning.groupLoad', { name: failure.name || failure.id, message: failure.message || '' }))),
        h('div', { className: 'mpt-foot' },
          h('div', { className: 'mpt-legend' }, groupViews.map((view) => h('span', { key: view.group.id, className: 'mpt-legend-item', style: { '--mpt-hue': String(view.hue) } },
            view.brand ? h(BrandLogo, { className: 'mpt-legend-logo', brand: view.brand }) : h('i', null), view.group.name))),
          h('span', { className: 'mpt-counter' }, t('table.count', { n: elements.length }))),
      ),
      document.body,
    );
  }

  return h('div', { className: 'mpt-root', ref: rootRef }, trigger, popover);
}

function loadingLabel(state) {
  return Boolean(state && state.status === 'loading');
}

  return ModelPeriodicTable;
}

export { CSS as PERIODIC_CSS, DICT as PERIODIC_COPY, NS as PERIODIC_NS };
