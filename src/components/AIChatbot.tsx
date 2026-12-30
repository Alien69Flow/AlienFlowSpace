import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Rocket, Zap, Send, ExternalLink } from 'lucide-react';
import aiTorAvatar from '@/assets/ai-tor-avatar.webp';
import { trackEvent } from '@/lib/analytics';
import { useLanguage } from '@/i18n/LanguageContext';
import { academyPartnerCount, conetworkingPartnerCount } from '@/data/partners';
import { clubCount } from '@/data/clubs';

type Message = {
  id: number;
  sender: 'ai' | 'user';
  text: string;
  /** Live count for the `{count}` placeholder in a response template. */
  count?: number;
  links?: { label: string; url: string }[];
};

const AI_TOR_URL = 'https://aitor.alienflow.space/';

interface KnowledgeEntry {
  keywords: string[];
  response: string;
  /** Exact figure taken from the catalog list for the `{count}` placeholder. */
  count?: number;
  links?: { label: string; url: string }[];
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: ['academy', 'aprende', 'learn', 'course', 'education', 'study', 'tutorial', 'teach', 'academia', 'aprender', 'curso', 'educação', 'estudo', 'apprendre', 'cours', 'éducation', 'étude', 'académie', '学院', '学习', '课程', '教育', '教程', 'अकादमी', 'सीख', 'पाठ्यक्रम', 'शिक्षा', 'ट्यूटोरियल', 'アカデミー', '学ぶ', '学習', 'コース', 'チュートリアル'],
    response: "The Academy is our learning hub with {count} platforms covering blockchain, DeFi, sustainability, and more. You'll find courses from edX, Hotmart, SkillShare, MasterClass, UNED, and many others — all curated to take you from beginner to expert.",
    count: academyPartnerCount,
    links: [{ label: 'Explore Academy', url: '/academy' }],
  },
  {
    keywords: ['clubs', 'club', 'community', 'comunidad', 'comunidades', 'belong', 'join', 'group', 'member', 'clube', 'clubes', 'comunidade', 'entrar', 'grupo', 'membro', 'communauté', 'communautés', 'rejoindre', 'groupe', 'membre', '俱乐部', '社群', '社区', '加入', '群组', '成员', 'क्लब', 'समुदाय', 'समूह', 'सदस्य', 'जुड़ें', 'クラブ', 'コミュニティ', 'グループ', 'メンバー', '参加'],
    response: 'Clubs are specialized communities within the ecosystem — crypto, gaming, music, and more. With {count} partner communities, you can find your tribe and connect with people who share your passions.',
    count: clubCount,
    links: [{ label: 'Browse Clubs', url: '/clubs' }],
  },
  {
    keywords: ['conetworking', 'networking', 'network', 'connect', 'collaborate', 'partner', 'partners', 'work together', 'business', 'socios', 'rede', 'conectar', 'colaborar', 'parceiro', 'parceiros', 'trabalhar juntos', 'negócios', 'sócios', 'réseautage', 'réseau', 'connecter', 'collaborer', 'partenaire', 'partenaires', 'travailler ensemble', 'affaires', 'associés', '人脉', '网络', '合作', '伙伴', '对接', '共创', 'नेटवर्किंग', 'नेटवर्क', 'सहयोग', 'साझेदार', 'साझेदारी', 'व्यापार', 'ネットワーキング', 'ネットワーク', 'つながる', '協力', 'パートナー', 'ビジネス'],
    response: 'CoNetWorKing is where collaboration happens. Connect with {count} aligned people and projects to build together. Whether you need a co-founder, a freelancer, or a strategic partner, this is the place.',
    count: conetworkingPartnerCount,
    links: [{ label: 'Start Connecting', url: '/conetworking' }],
  },
  {
    keywords: ['seven modules', 'modules', 'what is ai tor', 'ai tor', 'aitor', 'overview', 'tabs', 'siete módulos', 'módulos', 'módulo', 'o que é ai tor', 'sete módulos', 'est-ce que ai tor', 'sept modules', 'module', 'aperçu', 'ai tor 是什么', '模块', '概览', 'ai tor क्या है', 'मॉड्यूल', 'अवलोकन', 'ai torとは', 'モジュール', '概要'],
    response: 'Ai Tor is the AlienFlowSpace intelligence terminal. It has seven modules: Agents, Alien, Cosmos, Globe, Markets, Games and System. Each module lives in its own tab on aitor.alienflow.space.',
    links: [{ label: 'Open Ai Tor', url: AI_TOR_URL }],
  },
  {
    keywords: ['agents', 'agent', 'chat', 'model', 'oracle', 'mcp', 'agentes', 'agente', 'oráculo', 'ferramentas mcp', 'outils mcp', 'mcp 工具', 'mcp टूल', 'mcpツール'],
    response: 'Agents is the multi-model chat with an oracle selector, agent sidebar, reasoning blocks and MCP tools.',
    links: [{ label: 'Open Agents', url: `${AI_TOR_URL}?tab=agents` }],
  },
  {
    keywords: ['alien', 'uap', 'ufo', 'camera', 'cameras', 'anomaly', 'câmera', 'câmeras', 'anomalia', 'caméra', 'caméras', 'anomalie', '外星人', '不明飞行物', '相机', '摄像头', '异常', 'एलियन', 'कैमरा', 'कैमरे', 'विसंगति', 'エイリアン', 'カメラ', '異常'],
    response: 'Alien is the UAP monitor: anomalies from three sources with severity filters and a live camera wall.',
    links: [{ label: 'Open Alien', url: `${AI_TOR_URL}?tab=alien` }],
  },
  {
    keywords: ['cosmos', 'solar', 'nasa', 'sentry', 'valhovey', 'solaire', '太阳', '哨兵', 'सौर', 'नासा', 'सेंट्री', 'वल्होवी', 'コスモス', '太陽', 'セントリー', 'ヴァルホーヴェイ'],
    response: 'Cosmos is an embedded explorer with three sources: NASA Eyes, Sentry and Valhovey.',
    links: [{ label: 'Open Cosmos', url: `${AI_TOR_URL}?tab=cosmos` }],
  },
  {
    keywords: ['globe', 'globo', 'cesium', 'layers', 'tactical', 'camadas', 'tático', 'calques', 'tactique', '地球仪', '图层', '战术', 'ग्लोब', 'परतें', 'रणनीतिक', 'グローブ', 'レイヤー', '戦術'],
    response: 'Globe is a tactical globe built on Cesium, with a layer catalog by groups, altitude shells and system spheres.',
    links: [{ label: 'Open Globe', url: `${AI_TOR_URL}?tab=globe` }],
  },
  {
    keywords: ['markets', 'market', 'alerts', 'signals', 'predictions', 'portfolio', 'mercados', 'mercado', 'alertas', 'sinais', 'previsões', 'carteira', 'marchés', 'marché', 'alertes', 'signaux', 'prédictions', 'portefeuille', '市场', '提醒', '信号', '预测', '投资组合', 'मार्केट', 'मार्केट्स', 'अलर्ट', 'संकेत', 'पूर्वानुमान', 'पोर्टफोलियो', 'マーケット', '市場', 'アラート', 'シグナル', '予測', 'ポートフォリオ'],
    response: 'Markets has eight sub-tabs: Alerts, Feed, Markets, Monitor, Movers, Portfolio, Predictions and Signals.',
    links: [{ label: 'Open Markets', url: `${AI_TOR_URL}?tab=markets` }],
  },
  {
    keywords: ['games', 'game', 'arcade', 'league', 'gamefi', 'juegos', 'juego', 'jogos', 'jogo', 'liga', 'jeux', 'jeu', 'ligue', '游戏', '街机', '联赛', 'गेम', 'गेम्स', 'आर्केड', 'लीग', 'गेमफाई', 'ゲーム', 'アーケード', 'リーグ'],
    response: 'Games is the browser arcade: fifteen games, a reproducible daily challenge, a seasonal league on the server and the ecosystem GameFi.',
    links: [{ label: 'Open Games', url: `${AI_TOR_URL}?tab=games` }],
  },
  {
    keywords: ['system', 'sistema', 'control', 'treasury', 'identity', 'levels', 'domains', 'integrations', 'controle', 'tesouraria', 'identidade', 'níveis', 'domínios', 'integrações', 'système', 'contrôle', 'trésorerie', 'identité', 'niveaux', 'domaines', 'intégrations', '系统', '控制', '国库', '身份', '等级', '域名', '集成', 'सिस्टम', 'नियंत्रण', 'खजाना', 'पहचान', 'स्तर', 'डोमेन', 'एकीकरण', 'システム', 'コントロール', 'トレジャリー', 'アイデンティティ', 'レベル', 'ドメイン', '統合'],
    response: 'System is the control center: ecosystem, treasury, execution console, access and identity, levels, domains, arsenal and integrations.',
    links: [{ label: 'Open System', url: `${AI_TOR_URL}?tab=system` }],
  },
];

const GREETING_RESPONSE = "I'm AI Tor, the AlienFlowSpace intelligence terminal. Ask me about Agents, Alien, Cosmos, Globe, Markets, Games or System.";

const FALLBACK_RESPONSE = "I'm not sure about that yet. Ask me about the seven Ai Tor modules: Agents, Alien, Cosmos, Globe, Markets, Games or System.";

function findResponse(input: string): KnowledgeEntry | null {
  const lower = input.toLowerCase();
  let bestMatch: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (lower.includes(keyword)) {
        score += keyword.split(' ').length > 1 ? 3 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  return bestScore > 0 ? bestMatch : null;
}

const AI_DAPP_ROLES = [
  { id: 'welcome', role: 'AI Tor Systems', icon: Rocket, color: '#39FF14', messages: ["What can I help you explore?"] },
  { id: 'agents', role: 'Agents', icon: Sparkles, color: '#EC4899', messages: ["Ask the multi-model chat."] },
  { id: 'markets', role: 'Markets', icon: Zap, color: '#F0D882', messages: ["Read live markets and signals."] }
];

const AIChatbot = () => {
  const { tr } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [showProactive, setShowProactive] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, sender: 'ai', text: GREETING_RESPONSE },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const messageIdRef = useRef(1);

  const currentRole = useMemo(() => AI_DAPP_ROLES[currentRoleIndex], [currentRoleIndex]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Cierre con Escape, foco atrapado en el panel y retorno del foco al
  // elemento que lo abrió (igual que el menú móvil y el buscador global).
  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && panel.contains(active);
      if (!inside) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const target = previousFocusRef.current;
      if (target && document.contains(target) && target.getClientRects().length > 0) {
        target.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (hasInteracted || isOpen) return;
    const timer = setTimeout(() => {
      setCurrentRoleIndex(Math.floor(Math.random() * AI_DAPP_ROLES.length));
      setShowProactive(true);
      setTimeout(() => setShowProactive(false), 10000);
    }, 18000);
    return () => clearTimeout(timer);
  }, [hasInteracted, isOpen]);

  useEffect(() => {
    const handleInteraction = () => setHasInteracted(true);
    const events = ['mousedown', 'keydown', 'touchstart'];
    events.forEach(e => window.addEventListener(e, handleInteraction, { once: true }));
    return () => events.forEach(e => window.removeEventListener(e, handleInteraction));
  }, []);

  const sendMessage = (query: string, displayText?: string) => {
    const normalized = query.trim();
    if (!normalized || isTyping) return;
    const text = (displayText ?? normalized).trim() || normalized;
    const userMsg: Message = { id: messageIdRef.current++, sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    trackEvent('chat_message', { message: normalized.substring(0, 50) });

    setTimeout(() => {
      const match = findResponse(normalized);
      const aiMsg: Message = {
        id: messageIdRef.current++,
        sender: 'ai',
        text: match ? match.response : FALLBACK_RESPONSE,
        count: match?.count,
        links: match?.links,
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 600 + Math.random() * 500);
  };

  const handleSend = () => sendMessage(input);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessageText = (msg: Message): string => {
    const localized = tr(msg.text);
    return msg.count !== undefined ? localized.replace('{count}', String(msg.count)) : localized;
  };

  const quickQuestions = [
    'What is Ai Tor?',
    'What are the seven modules?',
    'What can I do in Markets?',
    'How do I open System?',
  ];

  return (
    <>
      <motion.button
        initial={{ scale: 0, rotate: -180, filter: "blur(20px)" }}
        animate={{ scale: 1, rotate: 0, filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 200, damping: 20, delay: 1.5 }}
        whileHover={{ scale: 1.1, boxShadow: `0 0 25px ${currentRole.color}44` }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[120] w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-alien-gold/40 overflow-hidden bg-black shadow-2xl"
        aria-label={tr("Open AI Tor chat")}
      >
        <img src={aiTorAvatar} alt="AI Tor" className="w-full h-full object-cover" />
      </motion.button>

      <AnimatePresence>
        {showProactive && !isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.8 }}
            onClick={() => {
              trackEvent('chat_open', { app: 'aitor' });
              setIsOpen(true);
            }}
            className="fixed bottom-24 right-6 z-[121] max-w-[260px] p-4 rounded-2xl bg-black/90 backdrop-blur-xl border border-white/10 shadow-2xl cursor-pointer"
            style={{ borderLeft: `4px solid ${currentRole.color}` }}
          >
            <div className="flex items-center gap-2 mb-1">
              <currentRole.icon size={12} style={{ color: currentRole.color }} />
              <span className="text-[11px] font-nasalization text-alien-gold tracking-widest uppercase">{tr(currentRole.role)}</span>
            </div>
            <p className="text-white text-xs font-exo leading-tight">{tr(currentRole.messages[0])}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={tr("AI TOR INTERFACE")}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0, x: 150, y: 150, filter: "blur(20px)" }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0, x: 150, y: 150, filter: "blur(20px)" }}
            transition={{ duration: 0.5, ease: "circOut" }}
            className="fixed z-[9999] bottom-6 right-6 left-6 sm:left-auto sm:w-[420px] md:w-[480px] h-[80vh] max-h-[700px] bg-alien-space-dark rounded-[2.5rem] border-2 border-alien-gold/30 shadow-[0_0_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col"
          >
            <div className="p-5 bg-black/60 border-b border-white/10 flex justify-between items-center flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full border border-alien-green/50 p-0.5">
                  <img src={aiTorAvatar} alt="AI" className="w-full h-full rounded-full object-cover" />
                </div>
                <div>
                  <h3 className="text-alien-gold font-nasalization text-[11px] tracking-widest leading-none">{tr("AI TOR INTERFACE")}</h3>
                  <span className="text-alien-green text-[11px] font-exo uppercase animate-pulse">{tr("Online")}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <a
                  href={AI_TOR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 hover:bg-white/10 rounded-full text-white/50 hover:text-alien-green transition-all"
                  title={tr("Open Ai Tor")}
                >
                  <ExternalLink size={18} />
                </a>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full text-white/50 hover:text-alien-green transition-all" aria-label={tr("Close chat")}>
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-black/30">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-alien-gold/20 border border-alien-gold/30 text-white rounded-2xl rounded-br-sm'
                        : 'bg-white/5 border border-white/10 text-alien-green/90 rounded-2xl rounded-bl-sm'
                    }`}
                  >
                    <p>{renderMessageText(msg)}</p>
                    {msg.links && msg.links.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.links.map((link, i) => (
                          <a
                            key={i}
                            href={link.url}
                            className="inline-flex items-center gap-1 text-[11px] text-alien-gold hover:text-alien-gold-light underline"
                          >
                            {tr(link.label)}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-alien-green rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-alien-green rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-alien-green rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              {messages.length === 1 && !isTyping && (
                <div className="pt-2">
                  <p className="text-[11px] text-white/40 mb-2 px-1">{tr("Quick questions:")}</p>
                  <div className="flex flex-wrap gap-2">
                    {quickQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(q, tr(q))}
                        className="text-[11px] px-3 py-1.5 bg-white/5 border border-white/10 text-alien-green/70 hover:text-alien-gold hover:border-alien-gold/30 rounded-full transition-all"
                      >
                        {tr(q)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-white/10 bg-black/40 flex-shrink-0">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={tr("Ask AI Tor anything...")}
                  className="flex-1 bg-white/5 border border-white/10 text-white text-sm px-4 py-2.5 rounded-full focus:outline-none focus:border-alien-green/50 placeholder:text-white/30 transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-10 h-10 rounded-full bg-alien-gold/20 border border-alien-gold/30 text-alien-gold hover:bg-alien-gold/30 disabled:opacity-30 flex items-center justify-center transition-all flex-shrink-0"
                  aria-label={tr("Send message")}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
