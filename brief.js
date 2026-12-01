const sources = require('../feeds.json');
const LIMIT = 10;
const NEWS_HEADLINE = /\b(announces?|launches?|raises?|raised|funding|series [a-e]|acquires?|acquisition|appoints?|layoffs?|invests?|investment|deal|regulation|lawsuit|sues|reportedly|breaks? down|shares? (?:drop|rise|fall|jump)|stock|earnings|revenue|sales forecast|quarterly results|public offering|ipo|cuts? jobs|to buy|to sell)\b/i;
const TOPICS = [
  { id: 'aibio', label: { zh: 'AI × 生物', en: 'AI × Bio' }, title: /alphafold|protein language|protein design|computational biology|generative biology|ai[- ](?:designed|driven|powered).{0,20}(?:protein|biology|drug)|machine learning.{0,30}(?:biology|protein|drug|genome)|(?:biology|protein|drug|genome).{0,30}(?:machine learning|artificial intelligence)|人工智能.{0,12}(?:生物|蛋白|药物|基因)|(?:蛋白|生物|药物|基因).{0,12}人工智能/i, body: /alphafold|protein language model|generative biology|computational biology|ai.{0,20}(?:protein|biology|drug|genome)|(?:protein|biology|drug|genome).{0,20}(?:ai|machine learning)|人工智能.{0,12}(?:生物|蛋白|药物|基因)/i },
  { id: 'deepsea', label: { zh: '深海', en: 'Deep sea' }, title: /deep[- ]sea|deep ocean|hadal|abyssal|seafloor|underwater.{0,15}(?:robot|vehicle|explor)|ocean exploration|hydrothermal vent|深海|海底|深渊带|热液喷口/i, body: /deep[- ]sea|hadal|abyssal|seafloor|hydrothermal vent|submersible|深海|海底|热液喷口/i },
  { id: 'space', label: { zh: '太空', en: 'Space' }, title: /space station|spaceflight|spacecraft|satellite|orbital|\brocket\b|astronomy|astrophysics|planetary|exoplanet|mars|lunar|nasa|space launch|rocket launch|launch vehicle|太空|航天|卫星|轨道|火箭|天文|行星|月球|火星/i, body: /space station|spacecraft|spaceflight|orbital mission|cosmos|宇宙|空间站/i },
  { id: 'neuro', label: { zh: '神经科学', en: 'Neuroscience' }, title: /neuroscien|\bneurons?\b|\bneuronal\b|\bbrain\b|\bcognition\b|connectome|synapse|brain[- ]computer|\bbci\b|神经科学|神经元|大脑|脑机|认知|突触/i, body: /neuroscience|brain-computer|neural interface|connectome|synapse|神经科学|神经元|脑机|突触/i },
  { id: 'extremophile', label: { zh: '极端微生物', en: 'Extremophiles' }, title: /extremophil|thermophil|halophil|acidophil|psychrophil|barophil|piezophil|archaea|archaeal|deep biosphere|极端微生物|古菌|嗜热|嗜盐|嗜酸|深部生物圈/i, body: /extremophil|thermophil|halophil|acidophil|archaeal|archaea|deep biosphere|极端微生物|古菌|嗜热|嗜盐|嗜酸|深部生物圈/i },
  { id: 'diverse', label: { zh: '多元智能', en: 'Diverse intelligence' }, title: /animal cognition|animal intelligence|plant intelligence|collective intelligence|swarm intelligence|distributed intelligence|nonhuman intelligence|octopus|cephalopod|corvid|cetacean|seti|extraterrestrial intelligence|alien life|动物认知|动物智能|植物智能|群体智能|分布式智能|非人类智能|章鱼|乌鸦|鲸类|地外生命/i, body: /animal cognition|animal intelligence|plant intelligence|collective intelligence|swarm intelligence|distributed intelligence|nonhuman intelligence|extraterrestrial intelligence|alien life|动物认知|动物智能|植物智能|群体智能|分布式智能|非人类智能|地外生命/i },
  { id: 'biotech', label: { zh: '生物技术', en: 'Biotech' }, title: /biotech|biotechnology|gene therap|genomic|crispr|synthetic biology|clinical trial|生物技术|基因治疗|基因组|合成生物/i, body: /biotech|biotechnology|gene therap|genomic|crispr|synthetic biology|clinical trial|生物技术|基因治疗|基因组|合成生物/i },
  { id: 'robotics', label: { zh: '机器人', en: 'Robotics' }, title: /robot|robotics|autonomous vehicle|humanoid|机器|机器人|自主驾驶|人形/i, body: /robot|robotics|humanoid|机器人|人形机器人/i },
  { id: 'quantum', label: { zh: '量子', en: 'Quantum' }, title: /quantum|量子/i, body: /quantum|量子/i },
  { id: 'climate', label: { zh: '气候', en: 'Climate' }, title: /climate|global warming|carbon capture|wildfire|气候|全球变暖|碳捕集|野火/i, body: /climate change|global warming|carbon capture|气候变化|全球变暖|碳捕集/i },
  { id: 'energy', label: { zh: '能源', en: 'Energy' }, title: /energy|battery|fusion|solar power|grid storage|能源|电池|核聚变|太阳能/i, body: /energy transition|battery|fusion energy|能源转型|电池|核聚变/i },
  { id: 'chips', label: { zh: '芯片与算力', en: 'Chips & compute' }, title: /semiconductor|chipmaker|gpu|data cent(?:er|re)|compute|芯片|半导体|数据中心|算力/i, body: /semiconductor|gpu|compute capacity|data cent(?:er|re)|芯片|半导体|数据中心|算力/i },
  { id: 'funding', label: { zh: '融资与创投', en: 'Funding & VC' }, title: /funding|raises? \$|series [abcde]|venture capital|investor|valuation|融资|创投|投资人|估值/i, body: /funding round|venture capital|raised \$|融资|风险投资|估值/i },
  { id: 'policy', label: { zh: '政策与治理', en: 'Policy & governance' }, title: /regulation|policy|legislation|antitrust|congress|监管|政策|立法|反垄断/i, body: /regulation|regulatory|policy|legislation|监管|政策|立法/i },
  { id: 'longevity', label: { zh: '长寿与健康', en: 'Health & longevity' }, title: /longevity|aging|ageing|health|medicine|disease|clinical|长寿|衰老|健康|医学|疾病|临床/i, body: /longevity|aging|ageing|healthcare|medical research|长寿|衰老|健康|医疗|医学/i },
  { id: 'agriculture', label: { zh: '农业与食物', en: 'Agriculture & food' }, title: /agriculture|farming|food system|crop|livestock|农业|农场|粮食|作物|畜牧/i, body: /agriculture|farming|food system|crop science|农业|粮食系统|作物/i },
  { id: 'research', label: { zh: '研究发现', en: 'Research' }, title: /study|research|findings|paper|experiment|研究|发现|论文|实验/i, body: /researchers found|new study|research suggests|研究人员发现|研究表明/i },
];
const SOURCE_TAGS = { science: 'research', technology: 'technology', capital: 'funding', editorial: 'ideas', personal: 'personal' };
function classify(article) {
  const title = article.title || '';
  const body = article.description || '';
  const topics = [];
  let score = 0;
  for (const [index, topic] of TOPICS.entries()) {
    if (topic.title.test(title)) { topics.push(topic.id); score += index < 6 ? 8 : 2; }
    else if (topic.body.test(body)) { topics.push(topic.id); score += index < 6 ? 3 : 1; }
  }
  if (!topics.length) topics.push(article.longread ? 'ideas' : (SOURCE_TAGS[article.kind] || 'research'));
  article.topics = topics;
  article.topicScore = score;
  article.longread = Boolean(article.longread) && !NEWS_HEADLINE.test(title);
  return article;
}
function decode(s = '') {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function tag(xml, names) {
  for (const name of names) {
    const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i');
    const m = xml.match(re);
    if (m) return decode(m[1]);
  }
  return '';
}
function parse(xml, source) {
  const blocks = [...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].map(x => x[2]);
  return blocks.map(block => {
    const title = tag(block, ['title']);
    const linkTag = block.match(/<link([^>]*)>([\s\S]*?)<\/link>/i);
    const linkAttr = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
    const link = (linkAttr && linkAttr[1]) || (linkTag && decode(linkTag[2])) || tag(block, ['guid', 'id']);
    const rawDate = tag(block, ['pubDate', 'published', 'updated', 'dc:date']);
    const date = Date.parse(rawDate) || 0;
    const description = tag(block, ['description', 'summary', 'content:encoded', 'content']);
    return { title, url: link, description, source: source.name, kind: source.kind, date, longread: Boolean(source.longread) };
  }).filter(x => x.title && /^https?:\/\//i.test(x.url));
}
module.exports = async function handler(req, res) {
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const customSources = (Array.isArray(body.substack) ? body.substack : []).slice(0, 10).flatMap(value => {
    try {
      const raw = typeof value === 'string' ? value : value.url;
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (url.protocol !== 'https:' || !/^[a-z0-9-]+\.substack\.com$/i.test(url.hostname) || (url.port && url.port !== '443')) return [];
      const slug = url.hostname.split('.')[0];
      return [{ name: `Substack · ${slug}`, url: `https://${url.hostname}/feed`, kind: 'personal', longread: true }];
    } catch { return []; }
  });
  const activeSources = [...sources, ...customSources.filter(custom => !sources.some(source => source.url === custom.url))];
  res.setHeader('Cache-Control', customSources.length ? 'no-store' : 's-maxage=300, stale-while-revalidate=900');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const results = await Promise.allSettled(activeSources.map(async source => {
    const response = await fetch(source.url, { headers: { 'user-agent': 'Daybook/1.0 (+RSS reader)', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(9000) });
    if (!response.ok) throw new Error(`Feed returned ${response.status}`);
    return parse(await response.text(), source);
  }));
  const articles = results.flatMap(r => r.status === 'fulfilled' ? r.value : []);
  const now = Date.now();
  const unique = [...new Map(articles.map(a => [a.url, a])).values()]
    .filter(a => !a.date || a.date <= now)
    .sort((a, b) => b.date - a.date);
  const sessionValue = body.session || (req.query && req.query.session);
  const session = sessionValue === 'pm' ? 'pm' : 'am';
  const requestedPage = Number(body.page ?? (req.query && req.query.page)) || 0;
  const requestedTag = String(body.tag || (req.query && req.query.tag) || '').slice(0, 40);
  const offset = Math.max(0, Math.min(250, requestedPage)) * LIMIT;
  const maxAge = session === 'pm' ? 45 * 24 * 60 * 60 * 1000 : 4 * 24 * 60 * 60 * 1000;
  const currentItems = unique.filter(a => !a.date || now - a.date <= maxAge).map(classify).filter(a => !requestedTag || a.topics.includes(requestedTag));
  const groups = new Map();
  for (const article of currentItems) {
    if (session === 'pm' && !article.longread) continue;
    if (session === 'am' && article.longread) continue;
    if (!groups.has(article.source)) groups.set(article.source, []);
    groups.get(article.source).push(article);
  }
  const topicalGroups = new Map();
  const fallbackGroups = new Map();
  for (const [source, items] of groups) {
    const prioritized = items.filter(a => a.topics.length).sort((a, b) => b.topicScore - a.topicScore || (b.date || 0) - (a.date || 0));
    const fallback = items.filter(a => !a.topics.length).sort((a, b) => (b.date || 0) - (a.date || 0));
    if (prioritized.length) topicalGroups.set(source, prioritized);
    if (fallback.length) fallbackGroups.set(source, fallback);
  }
  function roundRobinBySource(groupMap) {
    const ordered = [...groupMap.values()].sort((a, b) => (b[0]?.date || 0) - (a[0]?.date || 0));
    const result = [];
    for (let i = 0; i < Math.max(0, ...ordered.map(g => g.length)); i++) for (const group of ordered) if (group[i]) result.push(group[i]);
    return result;
  }
  const roundRobin = [...roundRobinBySource(topicalGroups), ...roundRobinBySource(fallbackGroups)];
  for (const article of roundRobin) delete article.topicScore;
  const chosen = roundRobin.slice(offset, offset + LIMIT);
  const hasMore = roundRobin.length > offset + chosen.length && requestedPage < 250;
  const updatedAt = new Date();
  res.status(200).json({ items: chosen, hasMore, page: Math.floor(offset / LIMIT), updatedAt: updatedAt.toISOString(), updatedTime: updatedAt.toLocaleTimeString('en-GB', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit' }), sourceCount: activeSources.length, articleCount: currentItems.length, availableSources: results.filter(r => r.status === 'fulfilled' && r.value.length).length });
};
