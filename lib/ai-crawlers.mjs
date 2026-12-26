/**
 * AI crawlers that are asked to stay away in robots.txt, and refused when they
 * come anyway and say who they are. Based on github.com/ai-robots-txt/ai.robots.txt;
 * look there for new names now and then. Ordinary search engines and the
 * fetchers that make link previews are left out on purpose.
 */
export const AI_CRAWLERS = [
  // OpenAI, Anthropic, Perplexity, Mistral, Cohere
  'GPTBot', 'ChatGPT-User', 'ChatGPT Agent', 'OAI-SearchBot', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Claude-Web', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'MistralAI-User', 'MistralAI-Index', 'MistralAI-Training', 'cohere-ai', 'cohere-training-data-crawler',
  // Google, Meta, Amazon, ByteDance: only their AI crawlers
  'Google-CloudVertexBot', 'Google-NotebookLM', 'GoogleAgent-Mariner', 'Gemini-Deep-Research', 'meta-externalagent', 'meta-externalfetcher', 'meta-webindexer', 'FacebookBot',
  'Amazonbot', 'bedrockbot', 'NovaAct', 'Bytespider', 'TikTokSpider', 'DoubaoBot',
  // Others that train on, search or answer from pages
  'CCBot', 'DeepSeekBot', 'GrokBot', 'QwenBot', 'KimiBot', 'MoonshotBot', 'ChatGLM-Spider', 'PanguBot', 'DuckAssistBot', 'YouBot', 'PhindBot', 'AI2Bot', 'Diffbot', 'ExaBot', 'TavilyBot', 'LinkupBot',
  'Timpibot', 'omgili', 'Kangaroo Bot', 'Webzio-Extended', 'Cotoyogi', 'ImagesiftBot', 'img2dataset', 'LAIONDownloader', 'laion-huggingface-processor',
  // Tools that collect pages for AI
  'FirecrawlAgent', 'Crawl4AI', 'Crawlspace', 'ApifyBot', 'ApifyWebsiteContentCrawler', 'Brightbot', 'Scrapy',
]

/** Names that exist only in robots.txt: the company's ordinary crawler obeys them, and search is not affected. */
export const ROBOTS_ONLY = ['Google-Extended', 'Applebot-Extended']

/** For next.config.mjs. The rules themselves, the terms, and pictures inside sent signatures stay open to all. */
export const refuseAiCrawlers = {
  source: '/((?!robots\\.txt$|terms$|i/|banner/|api/no-ai$).*)',
  has: [{ type: 'header', key: 'user-agent', value: `.*(?:${AI_CRAWLERS.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}).*` }],
  destination: '/api/no-ai',
}
