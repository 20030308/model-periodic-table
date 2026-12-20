/**
 * Provider billing multipliers ("倍率") for the periodic-table model picker.
 *
 * DSH's model catalog does not expose prices, but every OpenAI-compatible relay
 * in front of a provider advertises them as a `credits` string on /v1/models.
 * This Host route reads each provider's profile (baseURL + apiKeyEnv) from the
 * settings service, resolves its key through the credentials service, and joins
 * the relay credits to the configured provider/model ids.
 *
 * Providers whose own relay catalog has no credits are filled from, in order:
 *   1. the same model under a sibling relay owner that does publish credits;
 *   2. DSH's price-book.v1.json, calibrated to the relay's credits scale.
 * Those values are prefixed with `~` so the browser can mark them as estimates.
 */

import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const RATIO_PATH = '/api/model-ratios'
const CACHE_TTL = 60_000
const REQUEST_TIMEOUT = 4_000
const PRICE_TTL = 600_000
// Median of relay-credits / weighted-public-price over 20 overlapping models.
const PRICE_TO_CREDITS = 0.193
const REFERENCE_ORDER = ['codearts', 'qoder', 'trae', 'workbuddy', 'sn', 'qwenwork']
const VENDORS = ['deepseek', 'zhipuai', 'alibaba', 'moonshotai', 'anthropic', 'openai', 'google', 'tencent', 'minimax', 'stepfun', 'bytedanceseed', 'meta', 'mistral', 'nvidia', 'xai', 'amazon', 'thinkingmachines']

const cache = { at: 0, value: null, pending: null }
const priceCache = { at: 0, index: null }

function json(status, body) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
}

function textOf(value) {
  return typeof value === 'string' ? value : ''
}

/** Lowercase alphanumerics only, matching the browser's route-key normalization. */
function normalized(value) {
  return textOf(value).toLowerCase().replace(/[^a-z0-9]/g, '')
}

function stripModelPrefix(value) {
  return textOf(value).replace(/^(sn|person|pre|model|openai|anthropic)[-_./]/i, '')
}

/** "sn-glm-5-3-p" -> "glm-5-3" and "glm-5.3-max" -> "glm-5.3". */
function stripSuffix(value) {
  return textOf(value).replace(/[-_](p|max)$/i, '')
}

function stripVendor(value) {
  const key = normalized(value)
  for (const vendor of VENDORS) if (key.startsWith(vendor)) return key.slice(vendor.length)
  return key
}

function lookupKeys(id, name) {
  const keys = []
  for (const value of [textOf(id), textOf(name)]) {
    for (const candidate of [normalized(value), normalized(stripModelPrefix(value)), normalized(stripSuffix(stripModelPrefix(value)))]) {
      if (candidate && keys.indexOf(candidate) === -1) keys.push(candidate)
    }
  }
  return keys
}

/**
 * Relay `credits` strings come in several shapes: "0.18x", "x0.6 credits",
 * "x0.00", "0.08x~0.18x". Normalize the numeric part; keep a range when given.
 */
function normalizeCredits(raw) {
  const text = textOf(raw).trim()
  if (!text) return null
  const matches = text.match(/\d+(?:\.\d+)?/g)
  if (!matches) return null
  const numbers = matches.map(Number).filter((number) => Number.isFinite(number))
  if (numbers.length === 0) return null
  const format = (number) => String(Math.round(number * 1000) / 1000)
  if (numbers.length > 1 && /[~～\-–]/.test(text)) return format(numbers[0]) + '–' + format(numbers[1])
  return format(numbers[0])
}

/** Index one relay catalog by normalized id, prefix/suffix-stripped id and display name. */
function indexCredits(items) {
  const index = Object.create(null)
  if (!Array.isArray(items)) return index
  for (const item of items) {
    if (!item || typeof item !== 'object') continue
    const credits = normalizeCredits(item.credits)
    if (!credits) continue
    const id = textOf(item.id || item.model)
    const name = textOf(item.name)
    for (const candidate of lookupKeys(id, name)) {
      if (index[candidate] === undefined) index[candidate] = credits
    }
  }
  return index
}

/** Resolve one configured model against a credits index. */
function lookupRatio(index, model) {
  if (!index) return null
  for (const key of lookupKeys(model && model.id, model && model.name)) {
    if (index[key] !== undefined) return index[key]
  }
  return null
}

function priceFilePath() {
  const base = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(base, 'storages', 'dsh-context', 'price-book.v1.json')
}

/** Weighted USD price per million tokens from DSH's models.dev-derived price book. */
function buildPriceIndex() {
  const index = Object.create(null)
  let parsed = null
  try {
    parsed = JSON.parse(readFileSync(priceFilePath(), 'utf8'))
  } catch (error) {
    return index
  }
  const source = parsed && parsed.source
  if (!source || typeof source !== 'object') return index
  for (const entry of Object.values(source)) {
    const models = entry && entry.models
    if (!models || typeof models !== 'object') continue
    for (const [id, info] of Object.entries(models)) {
      const cost = info && info.cost
      if (!cost || !Number.isFinite(cost.input) || !Number.isFinite(cost.output)) continue
      const score = cost.input * 0.25 + cost.output * 0.75
      const canonical = textOf(info.canonical_model_id)
      const keys = lookupKeys(id, canonical).concat([
        normalized(id), stripVendor(id), normalized(canonical), stripVendor(canonical),
      ])
      for (const key of keys) {
        if (key && index[key] === undefined) index[key] = score
      }
    }
  }
  return index
}

function getPriceIndex() {
  const now = Date.now()
  if (priceCache.index && now - priceCache.at < PRICE_TTL) return priceCache.index
  priceCache.index = buildPriceIndex()
  priceCache.at = now
  return priceCache.index
}

function lookupPrice(index, model) {
  for (const key of lookupKeys(model && model.id, model && model.name)) {
    const value = index[key]
    if (value !== undefined && Number.isFinite(value)) return value
  }
  return null
}

function formatRatioNumber(value) {
  return String(Math.round(value * 1000) / 1000)
}

async function fetchCatalog(baseURL, apiKey) {
  const url = textOf(baseURL).replace(/\/+$/, '') + '/models'
  const headers = { accept: 'application/json' }
  if (apiKey) headers.authorization = 'Bearer ' + apiKey
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT) })
  if (!response.ok) return null
  const body = await response.json().catch(() => null)
  if (Array.isArray(body)) return body
  if (body && Array.isArray(body.data)) return body.data
  if (body && Array.isArray(body.models)) return body.models
  return null
}

/** Walk a configurable provider's settingsPath to its profile object. */
function providerProfile(namespaces, provider) {
  let value = namespaces.find((namespace) => namespace && namespace.ns === provider.settingsNs)?.value
  for (const key of provider.settingsPath || []) {
    value = value && typeof value === 'object' ? Reflect.get(value, key) : undefined
  }
  return value && typeof value === 'object' ? value : null
}

async function providerKey(credentials, profile) {
  const ref = textOf(profile && profile.apiKeyEnv)
  if (!ref || !credentials || typeof credentials.resolve !== 'function') return ''
  try {
    const resolved = await credentials.resolve(ref)
    return textOf(resolved && resolved.value)
  } catch (error) {
    return ''
  }
}

/**
 * Collect every provider's multiplier table. Per-provider authenticated calls
 * matter: the same model id can carry different multipliers under different
 * relay owners, so exact matches always come from that provider's own key.
 */
async function collect(ctx) {
  const settings = ctx.get('settings')
  const llm = ctx.get('llm')
  const credentials = ctx.get('credentials')
  if (!settings || typeof settings.describe !== 'function' || !llm) return null
  const providers = typeof llm.listConfigurableProviders === 'function' ? llm.listConfigurableProviders() : []
  if (!Array.isArray(providers) || providers.length === 0) return null

  let namespaces = []
  try {
    namespaces = settings.describe({ redactSecrets: true })
  } catch (error) {
    ctx.logger?.warn?.('Model Ratios could not describe settings: %s', error)
    return null
  }

  const jobs = []
  for (const provider of providers) {
    if (!provider || typeof provider !== 'object') continue
    const id = textOf(provider.provider)
    if (!id || id === 'deepseek-account') continue
    let profile = null
    try {
      profile = providerProfile(namespaces, provider)
    } catch (error) {
      profile = null
    }
    const baseURL = textOf(profile && profile.baseURL)
    if (!baseURL) continue
    jobs.push((async () => ({
      id,
      baseURL,
      models: Array.isArray(profile.models) ? profile.models : [],
      items: await fetchCatalog(baseURL, await providerKey(credentials, profile)),
    }))())
  }

  const results = (await Promise.all(jobs.map((job) => job.catch(() => null)))).filter(Boolean)
  const byId = Object.create(null)
  for (const result of results) byId[result.id] = result

  // Sibling-owner fallback: same relay credits unit, deterministic priority.
  const reference = Object.create(null)
  const mergeReference = (id) => {
    const result = byId[id]
    if (!result || !result.items) return
    const index = indexCredits(result.items)
    for (const key of Object.keys(index)) {
      if (reference[key] === undefined) reference[key] = index[key]
    }
  }
  for (const id of REFERENCE_ORDER) mergeReference(id)
  for (const result of results) {
    if (REFERENCE_ORDER.indexOf(result.id) === -1) mergeReference(result.id)
  }

  const priceIndex = getPriceIndex()
  const byProvider = {}
  for (const result of results) {
    const exactIndex = result.items ? indexCredits(result.items) : null
    // Keys stay keyed by the DSH model ids from the provider profile so the
    // browser never has to guess how a catalog id maps onto a relay id.
    const ratios = {}
    const estimated = {}
    for (const model of result.models) {
      const modelId = textOf(model && model.id)
      if (!modelId) continue
      const exact = lookupRatio(exactIndex, model)
      if (exact) {
        ratios[modelId] = exact
        continue
      }
      const sibling = lookupRatio(reference, model)
      if (sibling) {
        const value = '~' + sibling
        ratios[modelId] = value
        estimated[modelId] = value
        continue
      }
      const price = lookupPrice(priceIndex, model)
      if (price !== null) {
        const value = '~' + formatRatioNumber(price * PRICE_TO_CREDITS)
        ratios[modelId] = value
        estimated[modelId] = value
      }
    }
    byProvider[result.id] = {
      baseURL: result.baseURL,
      models: result.models.length,
      source: exactIndex ? 'provider-key' : 'unavailable',
      ratios,
      estimated,
    }
  }

  return {
    ok: true,
    fetchedAt: Date.now(),
    providers: byProvider,
  }
}

async function readRatios(ctx) {
  const now = Date.now()
  if (cache.value && now - cache.at < CACHE_TTL) return cache.value
  if (cache.pending) return cache.pending
  cache.pending = (async () => {
    try {
      const value = await collect(ctx)
      if (value) { cache.value = value; cache.at = Date.now() }
      return value || cache.value
    } finally {
      cache.pending = null
    }
  })()
  return cache.pending
}

export function registerModelRatios(ctx) {
  // Connection dispatches exact Fetch routes only to authenticated owner peers.
  ctx.effect(() => ctx.connection.fetch.register({
    path: RATIO_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async () => {
      try {
        const value = await readRatios(ctx)
        if (!value) return json(200, { ok: false, code: 'ratio-source-unavailable', providers: {} })
        return json(200, value)
      } catch (error) {
        ctx.logger?.warn?.('Model Ratios could not read provider multipliers: %s', error)
        return json(200, { ok: false, code: 'ratio-source-failed', providers: {} })
      }
    },
  }))
}
