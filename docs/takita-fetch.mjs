// Standalone Fetch examples for Frontend and feat/tor. No storage or mock dependency.
export function takita(base = 'http://127.0.0.1:8000', token) {
  async function request(path, body, signal, key) {
    const headers = {}
    if (token) headers.Authorization = 'Bearer ' + token
    if (key) headers['Idempotency-Key'] = key
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    const response = await fetch(base.replace(/\/+$/, '') + '/v1/' + path, {
      method: body === undefined ? 'GET' : 'POST',
      body: JSON.stringify(body), headers, signal,
    })
    const data = await response.json()
    if (!response.ok) {
      const error = new Error(typeof data.detail === 'string' ? data.detail : 'HTTP ' + response.status)
      throw Object.assign(error, { status: response.status, detail: data.detail })
    }
    return data
  }
  const business = id => 'businesses/' + encodeURIComponent(id)
  const params = values => new URLSearchParams(
    Object.entries(values ?? {}).filter(([, value]) => value != null && value !== '')
  )
  const forecast = (id, filters, signal) =>
    request(business(id) + '/price-forecast?' + params(filters), undefined, signal)
  return {
    forBusiness: id => ({
      getPriceForecast: (filters, signal) => forecast(id, filters, signal),
      getDefaults: signal => request(business(id) + '/workspace/defaults', undefined, signal),
    }),
    signIn: async form => {
      const session = await request('auth/login', form)
      if (!session.access_token) throw new Error('Sesi login tidak tersedia')
      return { session, api: takita(base, session.access_token) }
    },
    login: form => request('auth/login', form),
    register: form => request('auth/register', form),
    recover: email => request('auth/recover', { email }),
    verifyRecovery: token_hash => request('auth/verify-recovery', { token_hash }),
    resetWithRecovery: async (token_hash, form) => {
      const session = await request('auth/verify-recovery', { token_hash })
      if (!session.access_token) throw new Error('Sesi pemulihan tidak tersedia')
      const recovery = takita(base, session.access_token)
      return recovery.reset(form)
    },
    reset: form => request('auth/reset', form),
    logout: () => request('auth/logout', {}),
    me: () => request('me'),
    getPrices: signal => request('demo/prices', undefined, signal).then(({ prices }) =>
      prices.map((harga, i) => ({ hari: 'H' + (i + 1), harga }))),
    estimate: plan => request('demo/estimate', plan),
    listBusinesses: signal => request('workspace/businesses', undefined, signal),
    createBusiness: (profile, kitchen, key = crypto.randomUUID()) =>
      request('workspace/businesses', { profile, kitchen }, undefined, key),
    getOnboardingMenus: signal => request('workspace/onboarding-menus', undefined, signal),
    getWorkspace: (id, signal) => request(business(id) + '/workspace', undefined, signal),
    sendWorkspaceCommand: (id, command) => request(business(id) + '/workspace/commands', command),
    askTaki: (id, question, context) => request(business(id) + '/agent/chat', { question, context }),
    getPriceForecast: forecast,
    getMarketSignals: signal => request('market-signals', undefined, signal),
    saveMarketReview: input => request('market-signals/review', input),
    getActiveMarketSignals: (ingredient, city, signal) =>
      request('market-signals/active?' + new URLSearchParams({ ingredient, city }), undefined, signal),
    history: (id, filters) => request(business(id) + '/history?' + params(filters)),
    spending: (id, from, to) =>
      request(business(id) + '/reports/spending?' + params({ from, to })),
  }
}
