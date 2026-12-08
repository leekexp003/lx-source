/**
 * @name Hei Music聚合源
 * @description 禁止批量测试！Q群1126251871
 * @version v3.1.0LTS
 * @author Compile by CatXiaolan
 */
;(function() {


const { EVENT_NAMES, request, on, send } = globalThis.lx

// 使用者 KEY：面板申请页下载专属音源时写入；为空表示未申请，最多 320k 音质
var ACCESS_KEY = 'HM-Y6S9-3DWQ-9PBY-RR9A'
// 无 KEY 时最高 320k（普通音质无需申请 KEY）；有 KEY 时保持用户所选音质
var _effectiveQuality = function(q) {
  if (ACCESS_KEY) return String(q || '')
  var v = String(q || '').toLowerCase()
  return v === '128k' || v === '320k' ? v : '320k'
}

// ========== 统计上报配置 ==========
// 上报地址存储于内部资源表，由 PANEL_REPORT_URL 运行时解码获得，源码中不含明文地址
// 为空字符串则不上报（PANEL_REPORT_URL 定义见下方解码函数之后）

// ========== 内部资源解码（密钥与字符表均在运行时派生，源码不保存明文） ==========
var _0x2b6e = [
  18,25,81,2,51,94,182,254,195,227,145,196,252,198,139,
]
var _0x2b6f = ''
var _0x2b6c = function() {
  if (_0x2b6f) return _0x2b6f
  var s = ''
  for (var i = 0; i < _0x2b6e.length; i++) s += String.fromCharCode((_0x2b6e[i] ^ (0x5a + i * 7)) & 255)
  return (_0x2b6f = s)
}
var _0x2b70 = [
  56,48,8,41,60,4,53,44,21,23,44,15,3,23,8,35,
  37,22,48,48,21,14,26,7,12,21,22,54,1,63,39,18,
  2,37,7,61,59,50,18,51,18,26,0,34,7,54,49,22,
  20,46,26,2,54,11,35,42,39,49,52,62,48,20,63,9,
]
var _0x2b71 = ''
var _0x2b6d = function() {
  if (_0x2b71) return _0x2b71
  var s = ''
  for (var i = 0; i < _0x2b70.length; i++) {
    var v = _0x2b70[i] ^ ((0x33 + ((i * 29) & 63)) & 63)
    s += String.fromCharCode(v < 26 ? 65 + v : v < 52 ? 71 + v : v < 62 ? v - 4 : v === 62 ? 95 : 45)
  }
  return (_0x2b71 = s)
}
// 解包：3 字符还原 16 位值（含位置轮换还原）
var _0x4e11 = function(str) {
  var A = _0x2b6d(), r = [], n = 0
  for (var i = 0; i + 2 < str.length; i += 3) {
    var v = (A.indexOf(str.charAt(i)) << 12) | (A.indexOf(str.charAt(i + 1)) << 6) | A.indexOf(str.charAt(i + 2))
    r.push((v - n * 17) & 0xffff)
    n++
  }
  return r
}
// 解码：逐字符与派生键异或还原明文
var _0x4e8f = function(arr) {
  var k = _0x2b6c(), r = ""
  for (var i = 0; i < arr.length; i++) r += String.fromCharCode(arr[i] ^ k.charCodeAt(i % k.length))
  return r
}

// 内部资源表：仅保留面板上报地址，音乐上游由启动时的运行时配置提供
var _0xa3b1 = {
  report_url: 'LLRLLDLgQLgmLgxLgYLljLj2LjgLl3LjvLlcLjfLj8LbILbRLbCLAELb4LAtLUVLUgLAELSALUKLSSLS9LOlLSkLvALOsLO0',
  report_url_fallback: 'LLRLLDLgQLgmLjjLgVLljLliLjbLj6LjPLlILjHLjpLAMLbpLbtLAyLbGLAYLAVLUwLUmLUpLS6LSoLSLLS6LSsLOHLOx',
}

// 运行时解码内部资源
// 兼容把 JSON 当字符串返回的客户端：统一转成对象，失败返回 null
var _jsonBody = function(body) {
  if (typeof body !== 'string') return body
  try { return JSON.parse(body) } catch (e) { return null }
}
var _runtimeValues = Object.create(null)
var _dec = function(name) {
  if (Object.prototype.hasOwnProperty.call(_runtimeValues, name)) return _runtimeValues[name] || ''
  var packed = _0xa3b1[name]
  if (!packed) return ''
  return _0x4e8f(_0x4e11(packed))
}
// 上报地址（解码获得，避免明文；为空则不上报）
var PANEL_REPORT_URL = _dec('report_url')
// 备用上报地址：主地址不可达时（网络错误/超时/5xx）自动切换
var PANEL_REPORT_FALLBACK = _dec('report_url_fallback')
var _panelBase = PANEL_REPORT_URL || PANEL_REPORT_FALLBACK
var _panelUsingFallback = false

// 切换到备用地址；已在备用或没有备用时返回 false
var _panelSwitchFallback = function() {
  if (_panelUsingFallback || !PANEL_REPORT_FALLBACK || PANEL_REPORT_FALLBACK === _panelBase) return false
  _panelUsingFallback = true
  _panelBase = PANEL_REPORT_FALLBACK
  return true
}

// 面板接口地址推导：同时兼容新 Go 路径 /report 与旧版 /report.php
var _panelURL = function(path) {
  if (!_panelBase) return ''
  return _panelBase.replace(/\/report(?:\.php)?.*$/, path)
}
var _panelPathURL = function(path) {
  return path === '/report' ? _panelBase : _panelURL(path)
}
// 面板请求：失败（网络错误/超时）时自动切换备用地址并重试一次；full=true 返回状态码与响应头
var _panelRequest = function(path, opts, full) {
  var send = full ? _0x6a01 : _0x6a02
  var url = _panelPathURL(path)
  if (!url) return Promise.reject(new Error('panel url empty'))
  return send(url, opts).catch(function(err) {
    if (!_panelSwitchFallback()) throw err
    return send(_panelPathURL(path), opts)
  })
}

// 运行时配置：启动只加载一次；音乐请求在配置成功前一律阻塞，失败后保持 fail-closed
var _runtimeConfigPromise = null
var _runtimeConfigError = null
var _runtimeConfigKeys = {
  endpoints: ['nianxin_kw','gdstudio','ynx_tx','ynx_tx2','nianxin_wy','nianxin_tx','nianxin_kg','wwwweb','vkeys_tx','migu_search','migu_listen','shouji_tx','oiapi_migu','kw_mobi','xinghai_api_base','ll_public','ll_sponsor'],
  credentials: ['ynx_api_key','shouji_tx_key','ll_public_key','ll_sponsor_key'],
  headers: ['migu_referer_app','migu_referer'],
}
var _runtimeGenericError = function() { return new Error('音源配置加载失败，请重新载入音源后重试') }
var _runtimeSection = function(body, name) {
  var section = body && body[name]
  if (!section || Object.prototype.toString.call(section) !== '[object Object]') throw _runtimeGenericError()
  return section
}
var _runtimeValidateURL = function(value) {
  if (typeof value !== 'string' || !value || value.length > 4096 || /[\s\x00-\x1f\x7f]/.test(value)) throw _runtimeGenericError()
  // 不要用 new URL()：LX 移动端跑在轻量 JS 引擎里，没有 URL 全局对象，
  // 一旦抛错会让整份运行时配置 fail-closed，表现为「移动端音源全部不可用」。
  // 这里用等价的正则校验：只接受 http/https 绝对地址，必须有主机名，禁止内嵌账号密码。
  var m = /^(https?):\/\/([^\/?#@]+)([\/?#].*)?$/i.exec(value)
  if (!m) throw _runtimeGenericError()
  var host = m[2]
  if (!host || host.length > 255) throw _runtimeGenericError()
  if (!/^[A-Za-z0-9._-]+(?::\d{1,5})?$/.test(host) && !/^\[[0-9A-Fa-f:.]+\](?::\d{1,5})?$/.test(host)) throw _runtimeGenericError()
  return value
}
var _applyRuntimeConfig = function(body) {
  if (!body || Number(body.schema_version) !== 1) throw _runtimeGenericError()
  var ep = _runtimeSection(body, 'endpoints'), cr = _runtimeSection(body, 'credentials'), hd = _runtimeSection(body, 'headers')
  var i, key, value
  for (i = 0; i < _runtimeConfigKeys.endpoints.length; i++) { key = _runtimeConfigKeys.endpoints[i]; value = _runtimeValidateURL(ep[key]); _runtimeValues[key] = value }
  for (i = 0; i < _runtimeConfigKeys.credentials.length; i++) { key = _runtimeConfigKeys.credentials[i]; value = cr[key]; if (typeof value !== 'string' || !value || value.length > 4096 || /[\s\x00-\x1f\x7f]/.test(value)) throw _runtimeGenericError(); _runtimeValues[key] = value }
  for (i = 0; i < _runtimeConfigKeys.headers.length; i++) { key = _runtimeConfigKeys.headers[i]; value = hd[key]; if (typeof value !== 'string' || !value || value.length > 4096 || /[\s\x00-\x1f\x7f]/.test(value)) throw _runtimeGenericError(); _runtimeValues[key] = value }
  if (typeof _0x6d01 !== 'undefined') _0x6d01[_g(103)] = _runtimeValues.nianxin_kw + '?id={id}&level={level}&type=mp3'
  if (typeof NIANXIN_TX_URL !== 'undefined') NIANXIN_TX_URL = _runtimeValues.nianxin_tx
  if (typeof NIANXIN_KG_URL !== 'undefined') NIANXIN_KG_URL = _runtimeValues.nianxin_kg
  if (typeof YNX_TX_URL !== 'undefined') { YNX_TX_URL = _runtimeValues.ynx_tx; YNX_TX2_URL = _runtimeValues.ynx_tx2; YNX_APIKEY = _runtimeValues.ynx_api_key }
  if (typeof NIANXIN_WY_URL !== 'undefined') NIANXIN_WY_URL = _runtimeValues.nianxin_wy
  if (typeof SHOUJI_TX_URL !== 'undefined') SHOUJI_TX_URL = _runtimeValues.shouji_tx + _runtimeValues.shouji_tx_key + '&type=json'
  if (typeof _0x6d02 !== 'undefined') _0x6d02 = _runtimeValues.kw_mobi
  if (typeof WWWWEB_URL !== 'undefined') WWWWEB_URL = _runtimeValues.wwwweb
  if (typeof VKEYS_TX_URL !== 'undefined') VKEYS_TX_URL = _runtimeValues.vkeys_tx
  if (typeof MIGU_SEARCH_URL !== 'undefined') { MIGU_SEARCH_URL = _runtimeValues.migu_search; MIGU_LISTEN_URL = _runtimeValues.migu_listen }
  if (typeof OIAPI_MIGU_URL !== 'undefined') OIAPI_MIGU_URL = _runtimeValues.oiapi_migu
  if (typeof _xhBase !== 'undefined') { _xhBase = _runtimeValues.xinghai_api_base; _xhTokenURL = _xhBase + 'token.php' }
  return true
}
var _loadRuntimeConfig = function() {
  if (_runtimeConfigPromise) return _runtimeConfigPromise
  _runtimeConfigPromise = _panelRequest('/api?action=source_runtime_config', { method: 'GET', timeout: 10000 }, true).then(function(resp) {
    if (!resp || resp.statusCode < 200 || resp.statusCode >= 300) throw _runtimeGenericError()
    var body = resp.body
    if (typeof body === 'string') { try { body = JSON.parse(body) } catch (e) { throw _runtimeGenericError() } }
    return _applyRuntimeConfig(body)
  }).catch(function() { _runtimeConfigError = _runtimeGenericError(); throw _runtimeConfigError })
  return _runtimeConfigPromise
}
// KEY 申请页地址（用户可见，始终使用主地址，不随回退变化）
var KEY_PAGE_URL = PANEL_REPORT_URL ? PANEL_REPORT_URL.replace(/\/report(?:\.php)?.*$/, '/key') : ''

// 内部文案表（运行时解码，按索引取值）
var _0x2c7a = [
  'SFgA35SSl', 'AGIAfMLlMLgYLgmLjO',
  'AGIAfMLlFLgp', 'LLGLL8LgGLgSLgxOUHO3j',
  'LLGLL8LgGLgSLgxOUHO3jLgxLjw', 'AGIAfMLliLgD',
  'viEvecU-3UXL', 'AGIAfMLg3LgS',
  'LLwLLYLgZLLILghLlkLlcLgELjLLlGLj3Lja', 'LLfLLRLg3Lg7Lg8Llr',
  'LLQLL6LgoLgMLghLleLjgLl2', 'LLdLLxvkobZ3S0-vgN',
  'AqKAqGU2SSyl', 'UdJUhRvkobZ3UPd',
  'UaGv0FOlAANn', 'LLLLLHLlmAbhS0q',
  'LLCLL1LLZLggLgpLlr', 'LLtLLKLgxLgmLg3Aq_Ai7',
  'vbfUvxLgyLL-LgwLlk', 'AGIAfMLlMLgYLgmLjOLgYLjMUYWUeVLbKLjKbPwA3OAR7',
  'AGIAfMLlMLgYLgmLjOLgYLjMbc8UJYUFzOugAc6A2R', 'AGIAfMLlFLgpLjjLgnbIDUJ2UFnLj4LjQLjr',


  'AGIAfMLlFLgpLjjLgnUQ8U0GLlRLjJbcTAQyAVU', 'AGIAfMLliLgDLjjLgnbIDUJ2UFnLj4LbbLlf',
  'AGIAfMLliLgDLjjLgnUQ8U0GLlRLjJbcTAQyAVU', 'LLQLL6LgoLgMLghLleLjgLl2Lj4Lj4bcTUnSUmkOu4APHANE',
  'LLQLL6LgoLgMLghLleLjgLl2Lj4Lj4U3tUDMLjtLbibPpA3FAVR', 'LLQLL6LgoLgMLghLleLjgLl2LjZO2TAN2Ap7OZj',
  'LLdLLxvkobZ3S0-vgNLgsbPtUnUUmiLlcLjNLjy', 'LLdLLxvkobZ3S0-vgNLgYLjMUYWUeVLbKLjKbPwA3OAR7',
  'LLdLLxvkobZ3S0-vgNLgYLjMURjvgSA_dURWUJTva1UNL', 'SFgA35SSlLlLbcbUaVUBdLjMLl6Ll0',
  'SFgA35SSlLl5LlCUQbUeTLl4LlDbPmA3qARU', 'SFgA35SSlLl5LlCvRWOyLvzQSIG',
  'SFgA35SSlLl5LlCUD_vgMAeKUkRUJ9vaZUNg', 'AGIAfMLg3LgSLlCbPcUrjUFwLjZLlTLjH',
  'AGIAfMLg3LgSLjjLgnUQ8U0GLlRLjJbcTAQyAVU', 'LLfLLRLg3Lg7Lg8LlrLgYLjMbPeUJYUFzLjGLjuLjtLbULbKLbk',
  'LLfLLRLg3Lg7Lg8LlrLgYLjMUYWUeVLbKLjKbPwA3OAR7', 'viEvecU-3UXLLjjLgnbxWUJ2UFnO3sAcoA2B',
  'viEvecU-3UXLLjjLgnUQ8U0GLlRLjJbcTAQyAVU', 'LLwLLYLgZLLILghLlkLlcLgELjLLlGLj3LjaLbGbGqUnUU2OLApLAQLAU',
  'LLwLLYLgZLLILghLlkLlcLgELjLLlGLj3LjaLbhLb3UuCU_ZLAgLU_bGNAuRAVk', 'LLGLL8LgGLgSLgxOUHO3jLjULjZbInUJOUmDLbGLj8LbI',
  'LLGLL8LgGLgSLgxOUHO3jLjULjZUQFUD6LjWLjKbI0AuDAVk', 'AqKAqGU2SSylLjjLgnbIDUJ2UFnLj4LbULlf',
  'AqKAqGU2SSylLjjLgnSIYA40UYWUeVAqT', 'AqKAqGU2SSylLjjLgnUDGU5lA9CUQFUD6',
  'AqKAqGU2SSylLjjLgnUDGOmZAmFA9XLjPLjSLbOLj8LALLbWLbeLU2Lbc', 'UdJUhRvkobZ3UPdLgYLgsbcQUnUUmiOuGAc9A2Y',
  'UdJUhRvkobZ3UPdLgYLgsUY3UewLjMLbkbPCAQrARs', 'UaGv0FOlAANnLjjLgnbIDUJ2UFnLj4LjQLjr',
  'UaGv0FOlAANnLjjLgnUQ8U0GLlRLjJbcTAQyAVU', 'UaGv0FOlAANnLjjLgnUDGvLnAeJURMUnXvanUqj',
  'LLLLLHLlmAbhS0qLgYLgsUY3UewLjMLbkbPCAQrARs', 'LLGLL8LgGLgSLgxOUHO3jLgxLjwLjdLlcbIVUdvU2FLbALbcLbm',
  'LLGLL8LgGLgSLgxOUHO3jLgxLjwLjdLlcUQ1UDoLbJLAVbIbA33ARH', 'LLCLL1LLZLggLgpLlrLgYLjMbPeUJYUFzLjGLjHLjp',
  'LLCLL1LLZLggLgpLlrLgYLjMSf4AhbU3tUDMAiw', 'LLCLL1LLZLggLgpLlrLgYLjMURjvgSA_dURWUJTva1UNL',
  'LLtLLKLgxLgmLg3Aq_Ai7LjULjZbInUJOUmDLbGLjcLbG', 'LLtLLKLgxLgmLg3Aq_Ai7LjULjZSfdA45UQ1UDoAa0',
  'LLtLLKLgxLgmLg3Aq_Ai7LjULjZUkCvlFADsURtUnnvrEUqo', 'vbfUvxLgyLL-LgwLlkLgYLjMbPeUJYUFzLjGLbALjV',
  'vbfUvxLgyLL-LgwLlkLgYLjMUYWUeVLbKLjKbPwA3OAR7', 'UrpABpSi4UP3',
  'AP0AvUS5qUDhAEcOXDAjiSJiFfWO3TUDQUzBvV6UfL', 'SIHAuxUYJU0NbfpUlV',
  'LLCLLoLgQLLELgYLlKLgsLlNLjULltLlcLj9Lj4LjRLb-LbTLbzLAY', 'OYfUu9OE_UJBLlu',
  'AGIAfMLg3LgSLjjLgn', 'LLfLLRLg3Lg7Lg8LlrLgYLjM',
  'viEvecU-3UXLLjjLgn', 'LLwLLYLgZLLILghLlkLlcLgELjLLlGLj3LjaLbhLb3',
  'LLGLL8LgGLgSLgxOUHO3jLjULjZ', 'AqKAqGLLWLlL',
  'UdJUhRvkobZ3UPdLgYLgs', 'LLLLLHLlmAbhS0qLgYLgs',
  'LLGLL8LgGLgSLgxOUHO3jLgxLjwLjdLlc', 'vbfUvxLgyLL-LgwLlkLgYLjM',
  'UOOU_lLlzLg3LgmUPOAk0ATcOEPLjdLjW', 'UrpABpSi4UP3UrYU7EAxtAFPLj4Lj4',
  'UrpUapU7zSeevkxbcOAxtAFPLj4Lj4', 'LgtLL1LgwLLELlQLlpLjLLgPLjyLlhLjPLjNLbSLjZLASLAhLbwLAHLbxLACLUeLSNLAyLUpLUyLSZLS2LOl',
  'LLsLLWLgxLgMLgtLlVLlTLlFLjh', 'LgYLL1LgwLLELlP',
  'LgYLLeLgYLggLg1Ll0LltLgILjh', 'LgYLLDLgHLL4Lg8Lg4',
  'LgYLL_LgoLLcLgcLj2LjgLlOLjh', 'LgYLLoLgELLELg8LlKLloLlVLl6LleLjwLjgLbc',
  'LgYLL0LgGLLILg3LlVLjlLlf', 'LgYLLzLgYLLfLg6LlkLloLljLjh',
  'LgYLLoLgELLELg8LlKLloLlVLjLLlXLly', 'LLCLLoLgQLLELgYLlKLg-Ll5LlsLloLbSLjgLbl',
  'LgYLL0LgGLgFLghLl0LltLgsLlrLloLjfLbd', 'LgYLL1LgwLLELgxLg4',
  'LgYLL1LgQLgMLg8LlXLlpLgsLlrLlHLbOLj2LbOLj8Ljs', 'LLRLLDLgQLgmLgxLgYLljLj2LlsLlXLblLbOLbSLjRLAMLb6Lb2LbsLbhLAxLUnLAHLUvLSALURLOALUPLSuLO1Lv5LOZLOTLvE',
  'LLWLL_LgoLLELg1Lj9LlTLlm', 'LLXLL3',
  'LLPLL2', 'LLWLL3',
  'LLfLLN', 'LLXLLR',
  'SaZbPSUR9bPCAm_AenFG8UAiSDSA9mUdcU-ubfZSnsO4LvKxUfsLgrO4MUJlAIdSdfUBsLUkLSrUFsOUgALhO6oA7u', 'LLCLLoLgQLLELgYLlKLg-Ll9LloLltLbOLjELjPLjPLAbLb1LbXLAyLbyLAZLUw',
  'LgYLLQLgwLlj', 'v_cO-VvzrScI',
]
_0x2c7a.push(
  'LLCLLoLgQLLELgYLlKLg-LlqLlC', 'LLCLLoLgQLLELgYLlKLg-Ll9LjALlsLj6LjN',
  'LgYLLeLgQLLfLg-LlwLltLlf', 'LgYLLYLg6LgNLgYLlTLg-',
  'LLRLLDLgQLgmLgxLgYLljLj2LlsLlXLblLbOLbSLjRLbSLbxLb1LbELbPLAXLURLSLLAc',
  'LLRLLDLgQLgmLgxLgYLljLj2LjLLlXLblLjOLbLLjZLbSLbRLbtLbELbZLAZLURLSg',
  'UzPUJdU80U_cATsO-0FGB', 'LgYLLeLgPLgNLg3LlpLloLlVLlQLlsLj6Lj9LbSLjZLASLAh',
  'SaRUvRLlNLgeFGX', 'FILv_eUc9SvnU_6FGB',
  'OLBUf-vkoUP3', 'LgtLL1LgwLLELlQLlpLjLLgPLjyLlhLjPLjNLbSLjZLASLAhLb8LAyLA8LA4LUWLSj',
  'OLBUf-UBGAFgOmyA25AWCOES', 'OLBUf-UBGAFgbcqUn0O3wUHYAswvgDLlcLb2LbYLbRLbAUupbGlv_5'
)
var _0x8d40 = {}
var _g = function(i) {
  if (_0x8d40[i] === undefined) _0x8d40[i] = _0x4e8f(_0x4e11(_0x2c7a[i]))
  return _0x8d40[i]
}

// 安全日志封装：移动版引擎宿主 API 极少，console 可能不存在，
// 直接使用 console.log 在初始化/请求阶段抛错会导致脚本初始化失败或请求异常
var _0x6b0f = function() {
  try {
    if (typeof console !== 'undefined' && console.log) console.log.apply(console, arguments)
  } catch (e) {}
}
var _0x6b0e = function() {
  try {
    if (typeof console !== 'undefined' && console.error) console.error.apply(console, arguments)
  } catch (e) {}
}

const _0x6a02 = (url, options) => {
  let abortFn = null
  const p = new Promise((resolve, reject) => {
    try {
      const opts = options || {}
      // 默认超时：竞速超时或调用方超时后，底层请求会在限期内自动终止，避免悬挂连接
      if (!opts.timeout) opts.timeout = 10000
      abortFn = request(url, opts, (err, resp) => {
        if (err) return reject(err)
        resolve(resp.body)
      })
    } catch (e) {
      reject(e)
    }
  })
  // 暴露中止能力，供竞速超时时取消底层请求
  p.abort = () => { try { if (typeof abortFn === 'function') abortFn() } catch (e) {} }
  return p
}

// 带响应头的请求封装：部分接口（如咪咕 listenSong）通过 302 返回真实直链，
// 需读取 Location 头才能拿到可播放地址
const _0x6a01 = (url, options) => {
  let abortFn = null
  const p = new Promise((resolve, reject) => {
    try {
      const opts = options || {}
      if (!opts.timeout) opts.timeout = 10000
      abortFn = request(url, opts, (err, resp) => {
        if (err) return reject(err)
        resolve({
          body: resp && resp.body,
          headers: (resp && resp.headers) || {},
          statusCode: resp && resp.statusCode,
          // LX-X 等客户端的原生请求会自动跟随 302，最终 URL 只能从这里取得
          url: resp && resp.url,
        })
      })
    } catch (e) {
      reject(e)
    }
  })
  p.abort = () => { try { if (typeof abortFn === 'function') abortFn() } catch (e) {} }
  return p
}

// 带超时的请求封装，避免慢速API阻塞并发竞速
// 超时优先中止底层 HTTP 请求（若封装链暴露了 abort），减少悬挂连接与无效上报
const _0x6a03 = function(promise, ms) {
  var timer = null
  var timeout = new Promise(function(_, reject) {
    timer = setTimeout(function() {
      try {
        if (promise && typeof promise.abort === 'function') promise.abort()
      } catch (e) {}
      reject(new Error(_g(69) + ms + 'ms)'))
    }, ms)
  })
  return Promise.race([promise, timeout]).then(function(v) {
    clearTimeout(timer)
    return v
  }, function(e) {
    clearTimeout(timer)
    throw e
  })
}

const _0x6a04 = function(url) {
  if (!url || typeof url !== 'string') return false
  if (url.indexOf('http://') !== 0 && url.indexOf('https://') !== 0) return false
  if (url.indexOf('panspace.kuwo.cn') !== -1) return false
  // 旧版曾把 QQ 的 AI000/A000/Q000/Q001 直链当成加密容器整体拦掉，导致
  // 臻品全景声/臻品 2.0/母带三档在 QQ 上永远无源（实为 fLaC 裸流，可直接播放）。
  // 逐档实测字节头：Q000/Q001/AI000 均以 "fLaC" 开头、206 分段可用，故不再拦截。
  return true
}

// URL 清洗：统一处理 HTML 实体、反斜杠转义与协议相对地址
const _0x6a0b = function(url) {
  if (typeof url !== 'string') return ''
  var s = url.trim()
  s = s.replace(/&amp;/g, '&').replace(/&#38;/g, '&').replace(/&#x26;/g, '&')
  s = s.replace(/\\\//g, '/')
  if (s.indexOf('//') === 0) s = 'https:' + s
  return s
}

// Location 可能是相对路径：按原请求地址补全 scheme + host
const _0x6a0c = function(base, loc) {
  loc = _0x6a0b(loc)
  if (!loc) return ''
  if (loc.indexOf('//') === 0) return 'https:' + loc
  if (loc.charAt(0) === '/') {
    var m = /^(https?:\/\/[^\/]+)/i.exec(String(base || ''))
    return m ? m[1] + loc : ''
  }
  return loc
}

// 媒体直链 https 升级：仅对已验证支持 https 的音频 CDN 生效，其余保持原样
const _0x6a09 = function(url) {
  url = _0x6a0b(url)
  if (typeof url !== 'string' || url.indexOf('http://') !== 0) return url
  var m = /^http:\/\/([^\/?#]+)/.exec(url)
  if (!m) return url
  var host = m[1].toLowerCase().replace(/:\d+$/, '')
  // 网易云 m*.music.126.net、QQ aqqmusic.tc.qq.com 等已实测支持 https；
  // Android/LX-X 下载器会拦截明文 HTTP，统一升级可避免“能播放但下载失败”
  // 字节系 / 汽水音乐 CDN（douyinvod、bytecdntp、pstatp、bytedance 等）同样会被明文流量策略拦住，
  // 实测这些域名 https 可用，一并升级，避免「能播放但下载后打不开」
  if (/^(?:[a-z0-9-]+\.)*(?:kuwo\.cn|qqmusic\.qq\.com|music\.126\.net|kugou\.com|migu\.cn)$/.test(host) ||
      /^aqqmusic\.tc\.qq\.com$/.test(host) ||
      /^(?:[a-z0-9-]+\.)*(?:douyinvod\.com|bytecdntp\.com|pstatp\.com|byteimg\.com|douyin\.com|bytedance\.com|snssdk\.com|ixigua\.com|volccdn\.com)$/.test(host)) return 'https://' + url.slice(7)
  return url
}

// 统计上报：异步发送调用数据到控制面板，不阻塞主流程
// 使用随机生成的用户ID区分用户，代替IP识别
var _cachedClientIp = ''
var _userId = ''
var _clientType = ''

// 检测客户端类型（轻量 UA 嗅探，兼容无 navigator 的环境）
var _0x6b07 = function() {
  try {
    var ua = (globalThis && globalThis.navigator && globalThis.navigator.userAgent) || ''
    if (/android/i.test(ua)) _clientType = 'Android'
    else if (/iphone|ipad|ios/i.test(ua)) _clientType = 'iOS'
    else if (/windows/i.test(ua)) _clientType = 'Windows'
    else if (/macintosh|mac os/i.test(ua)) _clientType = 'macOS'
    else if (/linux/i.test(ua)) _clientType = 'Linux'
  } catch(e) {}
  // 移动版无 navigator：用洛雪宿主环境标识兜底
  if (!_clientType) {
    try {
      var env = (globalThis && globalThis.lx && globalThis.lx.env) || ''
      if (env === 'mobile') _clientType = 'LX-Mobile'
      else if (env === 'desktop') _clientType = 'LX-Desktop'
    } catch(e) {}
  }
}

// 设备特征：与后台 IP/UA 共同确定稳定用户ID（移动版仅能取到 env 与时区）
var _deviceFp = ''
var _0x6b12 = function() {
  var parts = []
  try {
    if (globalThis && globalThis.lx && globalThis.lx.env) parts.push('env:' + globalThis.lx.env)
  } catch(e) {}
  try {
    var nav = (globalThis && globalThis.navigator) || null
    if (nav) {
      // 不把 UA 计入指纹：客户端/脚本升级可能改变 UA，会导致用户ID变化
      if (nav.language) parts.push('lang:' + nav.language)
      if (nav.platform) parts.push('plat:' + nav.platform)
      if (nav.hardwareConcurrency) parts.push('cores:' + nav.hardwareConcurrency)
      if (nav.deviceMemory) parts.push('mem:' + nav.deviceMemory)
    }
  } catch(e) {}
  try {
    var scr = (globalThis && globalThis.screen) || null
    if (scr) parts.push('scr:' + scr.width + 'x' + scr.height + 'x' + (scr.colorDepth || 0))
  } catch(e) {}
  try {
    if (globalThis && typeof globalThis.devicePixelRatio === 'number') parts.push('dpr:' + globalThis.devicePixelRatio)
  } catch(e) {}
  try { parts.push('tz:' + new Date().getTimezoneOffset()) } catch(e) {}
  _deviceFp = parts.join('|')
}

var _0x6b06 = function() {
  // 生成随机用户ID（格式: U + 12位随机十六进制）
  // 混入时间戳与随机数：部分客户端 Math.random 序列固定，仅用随机数会导致所有用户ID相同
  var chars = '0123456789abcdef'
  var n = ((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) & 0x7fffffff
  var id = 'U'
  for (var i = 0; i < 12; i++) {
    n = (n * 1103515245 + 12345) & 0x7fffffff
    id += chars.charAt(n & 15)
  }
  _userId = id
  // 已申请 KEY 时，KEY 即用户身份
  if (ACCESS_KEY) _userId = ACCESS_KEY
}

// 公网 IP 合法性校验：过滤内网、回环、链路本地与运营商级 NAT 地址
var _isPublicIp = function(raw) {
  var s = String(raw || '').trim()
  if (!s) return false
  var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s)
  if (m) {
    var a = +m[1], b = +m[2], c = +m[3], d = +m[4]
    if (a > 255 || b > 255 || c > 255 || d > 255) return false
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false
    if (a === 169 && b === 254) return false
    if (a === 172 && b >= 16 && b <= 31) return false
    if (a === 192 && b === 168) return false
    if (a === 100 && b >= 64 && b <= 127) return false
    if (a === 198 && (b === 18 || b === 19)) return false
    return true
  }
  if (s.indexOf(':') !== -1) {
    var low = s.toLowerCase()
    if (low === '::' || low === '::1') return false
    if (/^f[cd][0-9a-f]{0,2}:/i.test(low) || /^fe[89ab][0-9a-f]{0,2}:/i.test(low)) return false
    return true
  }
  return false
}

var _clientIpPromise = null
var _ipReady = false
// 公网 IP 获取：多服务商并行竞速，首个有效公网 IP 胜出并中止其余请求
// 单路超时 1.2 秒，避免拖慢随后的 action=ip 与 check_update（更新弹窗对延迟敏感）
var _0x6b08 = function() {
  if (_clientIpPromise) return _clientIpPromise
  _clientIpPromise = new Promise(function(resolve) {
    var urls = [_g(97), _g(112), _g(113)]
    var pending = urls.length
    var settled = false
    var reqs = []
    var finish = function(ip) {
      if (settled) return
      settled = true
      for (var j = 0; j < reqs.length; j++) {
        try { if (reqs[j] && typeof reqs[j].abort === 'function') reqs[j].abort() } catch(e) {}
      }
      if (ip) {
        _cachedClientIp = ip
        resolve(ip)
      } else {
        resolve('')
      }
    }
    var pick = function(body) {
      var ip = body && (body.ip || body.query || body.address)
      if (!ip) return ''
      var s = String(ip).trim()
      if (!s) return ''
      s = s.replace(/^for=/i, '').replace(/^["']|["']$/g, '')
      if (s.indexOf(',') !== -1) s = s.split(',')[0].trim()
      if (s.charAt(0) === '[') {
        var end = s.indexOf(']')
        if (end > 0) s = s.slice(1, end)
      } else if (s.indexOf(':') !== -1 && s.indexOf('.') !== -1) {
        s = s.split(':')[0]
      }
      return _isPublicIp(s) ? s : ''
    }
    if (!pending) { finish(''); return }
    urls.forEach(function(u) {
      try {
        var p = _0x6a02(u, { method: 'GET', timeout: 1200 }).then(function(body) {
          if (typeof body === 'string') {
            try { body = JSON.parse(body) } catch(e) { body = null }
          }
          var ip = pick(body)
          if (ip) { finish(ip); return }
          pending--
          if (pending === 0) finish('')
        }).catch(function() {
          pending--
          if (pending === 0) finish('')
        })
        reqs.push(p)
      } catch(e) {
        pending--
        if (pending === 0) finish('')
      }
    })
  })
  return _clientIpPromise
}

// 使用者IP上报：等待公网 IP 获取完成后发送，失败自动重试一次；后台以服务端观测 IP 优先
var _ipReported = false
var _0x6b15 = function() {
  if (!_panelBase || _ipReported) return
  var attempt = 0
  var post = function() {
    if (_ipReported) return
    attempt++
    try {
      var body = _g(108) + _g(88) + encodeURIComponent(_userId || '')
        + _g(89) + encodeURIComponent(_clientType)
      if (_cachedClientIp) body += _g(92) + encodeURIComponent(_cachedClientIp)
      if (_deviceFp) body += _g(106) + encodeURIComponent(_deviceFp)
      body += _g(115) + encodeURIComponent(SCRIPT_VERSION)
      body += '&key=' + encodeURIComponent(ACCESS_KEY)
      _panelRequest('/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      }, true).then(function(resp) {
        var sc = resp && resp.statusCode
        // 仅终态响应标记已上报；5xx/无状态码视为暂时失败，切换备用地址并重试
        if (!sc || sc >= 500) {
          _panelSwitchFallback()
          if (attempt < 2) setTimeout(post, 1500)
          return
        }
        _ipReported = true
        _0x6b13(sc, resp && resp.body)
      }).catch(function() {
        if (attempt < 2) setTimeout(post, 1500)
      })
    } catch(e) {
      if (attempt < 2) setTimeout(post, 1500)
    }
  }
  try {
    _0x6b08().then(post, post)
  } catch(e) {
    post()
  }
}

// 更新弹窗投递结果回传：成功但无弹窗=客户端「允许更新弹窗」开关关闭；失败=客户端拒绝（附原因）
var _0x6b16 = function(status, msg) {
  if (!_panelBase) return
  try {
    var body = _g(109) + _g(110) + status
    if (msg) body += _g(111) + encodeURIComponent(String(msg).substring(0, 200))
    if (_userId) body += _g(88) + encodeURIComponent(_userId)
    if (_clientType) body += _g(89) + encodeURIComponent(_clientType)
    if (_cachedClientIp) body += _g(92) + encodeURIComponent(_cachedClientIp)
    if (_deviceFp) body += _g(106) + encodeURIComponent(_deviceFp)
    body += '&key=' + encodeURIComponent(ACCESS_KEY)
    _panelRequest('/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }, true).then(function(resp) {
      _0x6b13(resp && resp.statusCode, resp && resp.body)
    }).catch(function() {})
  } catch(e) {}
}

// 拉黑原因文案：自动拉黑展示具体触发项，手动拉黑展示管理员备注
var _blacklistErrorText = function(body) {
  var type = String((body && body.blacklist_type) || '')
  var reason = body && body.blacklist_reason ? String(body.blacklist_reason) : ''
  if (type === 'auto') return '您触发了自动拉黑' + (reason ? '：' + reason : '')
  if (type === 'manual') return '您已被管理员拉黑' + (reason ? '：' + reason : '')
  return ''
}

// 面板回包统一处理：采纳后台发放的用户ID；命中黑名单或频率限制时本地停用
var _0x6b13 = function(statusCode, respBody) {
  var body = respBody
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch(e) { body = null }
  }
  if (body && typeof body === 'object') {
    if (body.user_id) _userId = String(body.user_id)
    if (body.userId) _userId = String(body.userId)
    // 面板回传实际采用的 IP：本机公网 IP 探测失败时用于后续上报/检查
    if (body.ip && !_cachedClientIp) {
      var reportedIp = String(body.ip).trim()
      if (_isPublicIp(reportedIp)) _cachedClientIp = reportedIp
    }
    if (body.maintenance === true) {
      _scriptDisabled = true
      var _maintReason = String(body.disabled_reason || body.message || '')
      if (!_maintReason) {
        _maintReason = body.maintenance_end
          ? '音源正在维护，预计完成时间：' + String(body.maintenance_end)
          : '音源正在维护，请稍后再试'
      }
      if (body.maintenance_message) _maintReason += '\n维护内容：' + body.maintenance_message
      _disabledReason = _maintReason
      _0x6b0b(_disabledReason)
    }
    if (body.blacklisted === true) {
      _scriptDisabled = true
      var reasonText = _blacklistErrorText(body)
      if (!reasonText) reasonText = String(body.disabled_reason || body.message || '')
      if (reasonText) {
        _disabledReason = reasonText
        _0x6b0b(reasonText)
      }
    }
    // 面板下发停用（版本失效/非官方版本/KEY 停用）：立即停用，不再等下一轮轮询
    if (body.disabled === true && !_disabledReason && body.disabled_reason) {
      _scriptDisabled = true
      _disabledReason = String(body.disabled_reason)
      _0x6b0b(_disabledReason)
    }
    // KEY 无效/被停用：优先展示面板返回的申请提示（黑名单原因优先级更高）
    if (body.key_invalid === true && !_keyInvalidReported) {
      _keyInvalidReported = true
      _scriptDisabled = true
      if (!_disabledReason) _disabledReason = String(body.message || '请到面板申请 KEY 后使用音源')
      _0x6b0b(_disabledReason)
    }
  }
  // 上报接口的 403/429 只表示本次上报被限流或缺少 KEY，不能因此停用整个音源；
  // 真正需要停用时，面板会在 body 里下发 maintenance/blacklisted/disabled/key_invalid。
}

// 接口失败熔断：连续失败 3 次后 5 分钟内跳过该接口，成功一次清零
var _sourceHealth = {}
var SOURCE_FAIL_LIMIT = 3
var SOURCE_COOLDOWN = 300000
var _0x6b1a = function(name) {
  var st = _sourceHealth[name]
  return !!(st && st.until > Date.now())
}
var _0x6b1b = function(name, ok) {
  if (ok) {
    delete _sourceHealth[name]
    return
  }
  var st = _sourceHealth[name] || { fails: 0, until: 0 }
  st.fails++
  if (st.fails >= SOURCE_FAIL_LIMIT) {
    st.fails = 0
    st.until = Date.now() + SOURCE_COOLDOWN
  }
  _sourceHealth[name] = st
}

// 用户ID兜底：弹窗不可用时，在最终失败提示中携带用户ID与脚本版本
var _pushUserIdOn = false
var _0x6b19 = function(text) {
  var s = String(text || '')
  if (!_pushUserIdOn || !_userId) return s
  return s + '\nKEY：' + _userId + _g(117) + SCRIPT_VERSION + '）'
}

var _0x6b04 = function(platform, apiName, success, responseTime, quality, requestId) {
  // 等待公网 IP 探测完成后再上报，确保与 action=ip/check_update 使用同一 client_ip
  if (_panelBase && !_ipReady && _clientIpPromise) {
    var _pendingArgs = arguments
    _clientIpPromise.then(function() {
      _ipReady = true
      _0x6b04.apply(null, _pendingArgs)
    }, function() {
      _ipReady = true
      _0x6b04.apply(null, _pendingArgs)
    })
    return
  }
  _0x6b1b(apiName, !!success)
  if (!_panelBase) return
  try {
    var q = String(quality || '')
    var body = _g(84) + encodeURIComponent(platform)
      + _g(85) + encodeURIComponent(apiName)
      + _g(86) + (success ? 1 : 0)
      + _g(87) + encodeURIComponent(String(responseTime))
      + _g(88) + encodeURIComponent(_userId)
      + _g(89) + encodeURIComponent(_clientType)
      + _g(90)
    if (q !== '') body += _g(91) + encodeURIComponent(q)
    if (requestId) body += '&request_id=' + encodeURIComponent(String(requestId))
    if (_cachedClientIp) body += _g(92) + encodeURIComponent(_cachedClientIp)
    if (_deviceFp) body += _g(106) + encodeURIComponent(_deviceFp)
    body += '&key=' + encodeURIComponent(ACCESS_KEY)
    _panelRequest('/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }, true).then(function(resp) {
      // 5xx 视为主地址暂时不可用，切换备用地址（下一条上报即生效）
      if (resp && resp.statusCode >= 500) _panelSwitchFallback()
      _0x6b13(resp && resp.statusCode, resp && resp.body)
    }).catch(function() {})
  } catch(e) {}
}

const _0x6a05 = function(musicInfo) {
  return musicInfo.hash || musicInfo.songmid || musicInfo.songId || musicInfo.id || musicInfo.rid || musicInfo.musicId || musicInfo.copyrightId || musicInfo.songid
}

const _0x6a06 = function(platform, musicInfo) {
  if (platform === _g(99)) return musicInfo.hash || musicInfo.songmid || musicInfo.id || musicInfo.rid || musicInfo.mid
  if (platform === _g(100)) return musicInfo.songmid || musicInfo.strMediaMid || musicInfo.mediaId || musicInfo.id
  if (platform === _g(101)) return musicInfo.contentId || musicInfo.songId || musicInfo.id || musicInfo.songmid || musicInfo.copyrightId
  if (platform === 'qs') return musicInfo.songmid || musicInfo.mediaId || musicInfo.strMediaId || musicInfo.id || musicInfo.songId || musicInfo.rid || musicInfo.hash
  return musicInfo.songmid || musicInfo.id || musicInfo.songId || musicInfo.rid || musicInfo.hash
}

// ========== 音质校验：档位期望 + 交付前核对 ==========
// 为什么校验：多个上游在缺资源时会静默降档——实测 QQ 各档都回同一个约 3.1MB 的 128k、
// 酷我 Hi-Res 只有 1.6MB、咪咕 128K 连文件大小都取不到，客户端「音质测试」因此报「文件大小不达标」。
// 做法：把「请求档位」翻译成可核对的期望（格式档位 + 字节下限），每个源取到直链后先核对，
// 不达标即视为该源失败，交给既有竞速继续试下一个源；全部不达标才报错，并说明各源实得格式与大小。
//
// 阈值来源：bytes 约等于 kbps * 1000 / 8 * 秒数，按「3~4 分钟常见歌曲」的 60%~70% 取整做固定下限：
// 128k 约 1.0MB、320k 约 2.5MB、flac 约 8MB、flac24bit/hires/atmos/atmos_plus/master 约 12MB。
// 能拿到时长（musicInfo.interval 或接口回传）时再按时长估一版，取更小值，避免短视频/纯音乐被误杀。

// 档位期望：kind 1=128k 级，2=320k 级，3=无损级（无损以上统一按无损格式判定，档次差别靠体积兜底）
var _Q_PROFILE = {
  '128k':       { level: 'standard', kind: 1, kbps: 128,  minBytes: 1 * 1024 * 1024 },
  '320k':       { level: 'exhigh',   kind: 2, kbps: 320,  minBytes: 2.5 * 1024 * 1024 },
  'flac':       { level: 'lossless', kind: 3, kbps: 740,  minBytes: 8 * 1024 * 1024 },
  'flac24bit':  { level: 'hires',    kind: 3, kbps: 1000, minBytes: 12 * 1024 * 1024 },
  'hires':      { level: 'hires',    kind: 3, kbps: 1200, minBytes: 12 * 1024 * 1024 },
  'atmos':      { level: 'atmos',    kind: 3, kbps: 1000, minBytes: 12 * 1024 * 1024 },
  'atmos_plus': { level: 'atmos',    kind: 3, kbps: 1200, minBytes: 12 * 1024 * 1024 },
  'master':     { level: 'master',   kind: 3, kbps: 1400, minBytes: 12 * 1024 * 1024 },
}

var _qProfile = function(quality) {
  var q = String(quality || '128k').toLowerCase()
  return _Q_PROFILE[q] || _Q_PROFILE['128k']
}

// 格式归一：'audio/mpeg'、'mp4'、'flac' 等写法统一成 flac/wav/ape/mp3/m4a/ogg/opus
var _qFormat = function(raw) {
  var s = String(raw || '').toLowerCase()
  if (!s) return ''
  if (s.indexOf('flac') !== -1) return 'flac'
  if (s.indexOf('wav') !== -1) return 'wav'
  if (s.indexOf('ape') !== -1) return 'ape'
  if (s.indexOf('opus') !== -1) return 'opus'
  if (s.indexOf('ogg') !== -1 || s.indexOf('vorbis') !== -1) return 'ogg'
  if (s.indexOf('m4a') !== -1 || s.indexOf('mp4') !== -1 || s.indexOf('aac') !== -1) return 'm4a'
  if (s.indexOf('mpeg') !== -1 || s.indexOf('mp3') !== -1) return 'mp3'
  return ''
}

// 格式所属档位：flac/wav/ape 算无损级；mp3/m4a 等按 320k 级（具体码率未知，不误杀）
var _Q_FMT_KIND = { flac: 3, wav: 3, ape: 3, mp3: 2, m4a: 2, ogg: 2, opus: 2 }

// 上游自报档位词 → 档位/码率/格式：只认写明的档位，认不出来返回 kind 0（一律放行，不误杀）
var _Q_TOKEN = {
  '32k': { kind: 1, br: 32, fmt: 'mp3' },
  '64k': { kind: 1, br: 64, fmt: 'mp3' },
  '128k': { kind: 1, br: 128, fmt: 'mp3' },
  '192k': { kind: 1, br: 192, fmt: 'mp3' },
  '256k': { kind: 2, br: 256, fmt: 'mp3' },
  '320k': { kind: 2, br: 320, fmt: 'mp3' },
  standard: { kind: 1, br: 128, fmt: 'mp3' },
  higher: { kind: 1, br: 192, fmt: 'mp3' },
  exhigh: { kind: 2, br: 320, fmt: 'mp3' },
  lossless: { kind: 3, br: 0, fmt: 'flac' },
  flac: { kind: 3, br: 0, fmt: 'flac' },
  flac24bit: { kind: 3, br: 0, fmt: 'flac' },
  hires: { kind: 3, br: 0, fmt: 'flac' },
  atmos: { kind: 3, br: 0, fmt: 'flac' },
  master: { kind: 3, br: 0, fmt: 'flac' },
}
// 先长后短：flac24bit 不能被 flac 抢先命中
var _Q_TOKEN_KEYS = ['flac24bit', 'atmos', 'master', 'lossless', 'hires', 'standard', 'exhigh', 'higher', '256k', '192k', '128k', '320k', '64k', '32k', 'flac']
var _qQualityProfile = function(raw) {
  var s = String(raw || '').toLowerCase().trim()
  if (!s) return { kind: 0, br: 0, fmt: '' }
  if (_Q_TOKEN[s]) return _Q_TOKEN[s]
  for (var i = 0; i < _Q_TOKEN_KEYS.length; i++) {
    if (s.indexOf(_Q_TOKEN_KEYS[i]) !== -1) return _Q_TOKEN[_Q_TOKEN_KEYS[i]]
  }
  var f = _qFormat(s)
  return { kind: _Q_FMT_KIND[f] || 0, br: 0, fmt: f }
}

// URL 线索：扩展名 + QQ 音质码；kind 0 表示判断不了（一律放行）
var _qUrlHint = function(url) {
  var hint = { fmt: '', kind: 0, token: '' }
  var s = String(url || '')
  if (!s) return hint
  var path = s.split('?')[0].split('#')[0]
  // QQ 直链文件名带音质码：M800=320k mp3，M500/C400=128k，F000=无损。
  // 只认「文件名开头就是音质码」且后面紧跟音频扩展名的写法，避免把别家 URL 里的
  // 随机片段误当成 QQ 音质码而误判降级（音质码后面没有扩展名时交给下面的扩展名分支）
  var m = /(?:^|[\/_])(M800|M500|C400|F000)[0-9A-Za-z]*(?=\.(?:mp3|m4a|mp4|flac)$)/i.exec(path)
  if (!m) {
    // 无扩展名的中转地址（如 /api/qq/C400xxxx）也认，加密容器已在 _0x6a04 统一排除
    if (!/\.[a-z0-9]{1,5}$/i.test(path)) {
      m = /(?:^|[\/_])(M800|M500|C400|F000)[0-9A-Za-z]*/i.exec(path)
    }
  }
  if (m) {
    var code = m[1]
    hint.token = code
    if (code === 'M800') { hint.fmt = 'mp3'; hint.kind = 2 }
    else if (code === 'F000') { hint.fmt = 'flac'; hint.kind = 3 }
    else { hint.fmt = 'm4a'; hint.kind = 1 }
  }
  if (!hint.kind) {
    var ext = /\.(flac|wav|ape|mp3|m4a|mp4|aac|ogg|oga|opus)$/i.exec(path)
    if (ext) {
      hint.fmt = _qFormat(ext[1])
      hint.kind = _Q_FMT_KIND[hint.fmt] || 0
    }
  }
  return hint
}

var _qNum = function(v) {
  var n = Number(v)
  return n > 0 && n < 1e12 ? n : 0
}

// 字节数 → MB 文案（保留 1 位小数），仅用于日志与报错
var _qMB = function(bytes) {
  return (Math.round(_qNum(bytes) / 104857.6) / 10) + 'MB'
}

// 校验上下文：时长（秒）、接口自报字节/码率/格式
var _qContext = function(musicInfo, meta) {
  var m = meta || {}
  var sec = _qNum(m.sec || m.duration || m.interval ||
    (musicInfo && (musicInfo.interval || musicInfo.duration || musicInfo.dt)) || 0)
  if (sec > 1200) sec = Math.round(sec / 1000) // 少数平台给毫秒
  if (sec > 3600) sec = 0
  // 上游自报档位（聆澜/星海回传 format、quality，酷我回传 br）也进入核对上下文：
  // 只比格式抓不到「128k 冒充 320k」，必须把档位词一起翻译成档位
  var qp = _qQualityProfile(m.quality || m.q || m.level || '')
  var fmt = _qFormat(m.format || m.fmt || m.type || '') || qp.fmt
  return {
    sec: sec,
    bytes: _qNum(m.size || m.bytes || m.filesize || 0),
    br: _qNum(m.br || m.kbps || m.bitrate || 0) || qp.br,
    format: fmt,
    qkind: qp.kind,
    qtext: String(m.quality || m.q || m.level || ''),
    html: m.html === true,
  }
}

// 该档位字节下限：有时长时按码率估算（留 45% 余量给 VBR/静音/短曲），否则用固定下限
var _qMinBytes = function(quality, ctx) {
  var prof = _qProfile(quality)
  var floor = prof.minBytes
  var sec = ctx && ctx.sec ? ctx.sec : 0
  if (sec > 0) {
    var bySec = prof.kbps * 1000 / 8 * sec * 0.55
    if (bySec > 0 && bySec < floor) floor = bySec
  }
  return Math.round(floor)
}

// 从响应头取文件总长：Content-Range 优先（Range 请求时 Content-Length 只是分段长度）
var _qBytesFromHeaders = function(headers) {
  var h = headers || {}
  var cr = h['content-range'] || h['Content-Range']
  if (cr) {
    var m = /\/(\d+)\s*$/.exec(String(cr))
    if (m) return _qNum(m[1])
  }
  return _qNum(h['content-length'] || h['Content-Length'])
}

var _qProbeCache = {}
var _qProbeKeys = []

var _qProbeOnce = function(url, method) {
  return _0x6a01(url, {
    method: method,
    headers: { 'User-Agent': 'Mozilla/5.0', 'Range': 'bytes=0-0' },
    timeout: 2500,
  }).then(function(resp) {
    var h = (resp && resp.headers) || {}
    var status = _qNum(resp && resp.statusCode)
    var ct = String(h['content-type'] || h['Content-Type'] || '').toLowerCase()
    var type = _qFormat(ct)
    // 403/404/405 等错误响应的 Content-Type 与长度没有参考价值（QQ 对 .flac 的 HEAD 回 403 + audio/x-ogg），
    // 当作「探测不可用」交给上层回退 GET 或直接放行，不能拿来判降级
    if (status >= 400) return { bytes: 0, type: '', html: false, status: status }
    return {
      bytes: _qBytesFromHeaders(h),
      type: type,
      // 明确回了 html / json / 纯文本 = 拿到的不是音频（链接过期、要登录、被限流时最常见）
      html: !!ct && !type && /html|xml|json|text\/plain/.test(ct),
      status: status,
    }
  })
}

// 探测媒体体积：先 HEAD（只读头），宿主不支持 HEAD 时退化为 GET + Range bytes=0-0
// （与 302 直链探测同一套路，Range 生效时最多传 1 字节）。
// 探测失败/超时/被客户端拦截一律返回空结果——校验本身不可用必须放行，不能把能播的歌判死。
var _qProbeMedia = function(url) {
  if (!url) return Promise.resolve({ bytes: 0, type: '', err: 'empty' })
  var cached = _qProbeCache[url]
  if (cached) return cached
  var task = _qProbeOnce(url, 'HEAD').then(function(r) {
    if (r && (r.bytes || r.type)) return r
    return _qProbeOnce(url, 'GET')
  }, function() {
    return _qProbeOnce(url, 'GET')
  }).catch(function(e) {
    return { bytes: 0, type: '', err: (e && e.message) ? e.message : 'probe failed' }
  })
  // 缓存上限 60 条：竞速会重复校验同一 URL，避免重复探测；超限丢最早的
  _qProbeCache[url] = task
  _qProbeKeys.push(url)
  if (_qProbeKeys.length > 60) delete _qProbeCache[_qProbeKeys.shift()]
  return task
}

// 纯本地判定（不发请求）：格式档位、接口自报码率、确切体积任一明显不足即判不达标
var _qVerdict = function(quality, url, ctx) {
  var prof = _qProfile(quality)
  var c = ctx || {}
  var hint = _qUrlHint(url)
  // 直链扩展名是确定信息，优先于接口自报与探测到的 Content-Type：
  // QQ 对 .flac 直链的 HEAD 会回 403 + audio/x-ogg，若让探测值优先，真无损会被判成降级，
  // 表现为「QQ 的 FLAC/臻品/臻品2.0 全部失败」；反过来，mp3 直链自称 flac 也会被识破。
  var fmt = hint.fmt || c.format
  var kind = _Q_FMT_KIND[fmt] || 0
  var got = c.format ? ('接口标注 ' + fmt) : (hint.token || fmt)
  // 0) 探测到的是网页 / JSON 而不是音频：播放器存下来打不开，直接判失败换源
  if (c.html) {
    return { ok: false, reason: '直链不是音频(返回网页)' }
  }
  // 1) 格式档位低于请求档位：请求无损却回 mp3/m4a（QQ 的 C400/M500 之类）直接算降级
  if (kind && kind < prof.kind) {
    return { ok: false, reason: '音质降级(请求 ' + quality + '，实得 ' + (got || '未知格式') + ')' }
  }
  // 2) 接口自报档位低于请求档位（汽水 / 酷我 用 128k 冒充 320k：格式同样是 mp3，只能靠档位词抓）
  if (c.qkind && prof.kind >= 2 && c.qkind < prof.kind) {
    return { ok: false, reason: '音质降级(请求 ' + quality + '，接口标注 ' + (c.qtext || '低档') + ')' }
  }
  // 2) 接口自报码率明显不足（酷我 mobi、gdstudio 会回传 br）
  if (c.br > 0 && prof.kind >= 2 && c.br < prof.kbps * 0.7) {
    return { ok: false, reason: '音质降级(请求 ' + quality + '，实得 ' + Math.round(c.br) + 'kbps)' }
  }
  // 3) 体积：只有拿到确切字节数才判，拿不到就放行
  var floor = _qMinBytes(quality, c)
  if (c.bytes > 0 && c.bytes < floor) {
    return { ok: false, reason: '文件偏小(请求 ' + quality + '，实得 ' + _qMB(c.bytes) + ' < 下限 ' + _qMB(floor) + ')' }
  }
  return { ok: true, bytes: c.bytes, fmt: fmt }
}

// 交付前核对（必要时探测一次体积）：永不 reject，探测不可用时放行
var _qCheck = function(quality, url, ctx) {
  var prof = _qProfile(quality)
  var c = ctx || {}
  var pre = _qVerdict(quality, url, c)
  if (!pre.ok) return Promise.resolve(pre)
  // 128k 是最低档，不存在再降档，不必为体积额外发请求（匿名用户对延迟敏感）
  if (c.bytes > 0 || prof.kind < 2) return Promise.resolve(pre)
  return _0x6a03(_qProbeMedia(url), 2600).then(function(m) {
    var merged = {
      sec: c.sec,
      bytes: c.bytes || (m && m.bytes) || 0,
      br: c.br,
      format: c.format || (m && m.type) || '',
      qkind: c.qkind,
      qtext: c.qtext,
      html: !!(m && m.html),
    }
    var res = _qVerdict(quality, url, merged)
    if (!res.ok) _0x6b0f('[HeiMusic] 音质校验未通过：' + res.reason)
    return res
  }, function() {
    return pre
  })
}

// 源返回值归一：允许返回 URL 字符串，或 { url, size/br/format } 让接口自报信息直接参与判定
var _qReplyOf = function(value) {
  if (typeof value === 'string') return { url: value, meta: null }
  if (value && typeof value === 'object' && typeof value.url === 'string') { return { url: value.url, meta: value } }
  return { url: '', meta: null }
}

// 源 → 交付：URL 合法性 + 音质核对，不达标抛错（含档位与实得格式/大小），由竞速记入失败并继续下一个源
var _qAccept = function(value, quality, musicInfo, loose) {
  var reply = _qReplyOf(value)
  if (!_0x6a04(reply.url)) return Promise.reject(new Error('无效URL'))
  var ctx = _qContext(musicInfo, reply.meta)
  return _qCheck(quality, reply.url, ctx).then(function(res) {
    if (res.ok) return reply.url
    // 最后一轮兜底：档位/体积不达标、但仍是能播放的音频时，宁可真播降级版本也不报错。
    if (loose && /音质降级|文件偏小/.test(String(res.reason || ''))) return reply.url
    throw new Error(res.reason)
  })
}

// 档位 → 念心系接口的 level 参数：无损以上必须逐档区分，
// 原来把 atmos/master/lossless 全映射成 lossless，等于所有高档都只请求 16bit 无损甚至 320k
const _0x6a07 = function(quality) {
  return _qProfile(quality).level
}

// level 试探链：接口不一定认识 atmos/master，原档取链失败时退一档拿真实直链，
// 是否达标仍由统一校验判定；最多两级，避免拖慢竞速
var _qLevelChain = function(quality) {
  var prof = _qProfile(quality)
  var chain = [prof.level]
  if (prof.kind >= 3 && prof.level !== 'lossless') chain.push('lossless')
  return chain
}

var _qTryLevel = function(quality, build) {
  var chain = _qLevelChain(quality)
  var i = 0
  var run = function() {
    var level = chain[i++]
    return build(level).catch(function(e) {
      if (i >= chain.length) throw e
      return run()
    })
  }
  return run()
}

const _0x6a08 = function(musicInfo) {
  var name = musicInfo.name || musicInfo.songName || ''
  var singer = musicInfo.singer || musicInfo.artist || ''
  if (name && singer) return name + ' ' + singer
  return name
}

// ========== API 源获取函数 ==========

// 念心SVIP - kw (从混淆代码提取的真实URL)
var _0x6d01 = {
  [_g(103)]: _dec('nianxin_kw') + '?id={id}&level={level}&type=mp3',
}
// 302 中转解析：念心 kw/tx/kg 返回 *.php 接口地址，直接交给播放器会导致
// 下载扩展名错误（.php 被存成 .mp3），文件打不开；探测 Location 取真实音频直链
// Range 仅取 1 字节：若宿主自动跟随跳转，最多传输 1 字节，避免整首拉入内存
const _0x6a0a = function(url) {
  return _0x6a01(url, {
    method: 'GET',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Range': 'bytes=0-0' },
    timeout: 3000,
  }).then(function(resp) {
    var h = (resp && resp.headers) || {}
    var loc = h.location || h.Location
    if (loc) {
      var resolved = _0x6a0c(url, loc)
      if (resolved && _0x6a04(resolved)) return resolved
      // 接口明确返回了跳转地址但不可播放（加密容器/非法协议）：交给竞速中的其他源
      var bad = new Error('302 返回不可播放链接')
      bad.code = 'BAD_LOCATION'
      throw bad
    }
    // 客户端自动跟随 302 时读不到 Location，使用响应最终 URL（LX-X / 部分新客户端）
    var finalUrl = resp && resp.url
    finalUrl = finalUrl ? _0x6a0b(finalUrl) : ''
    if (finalUrl && finalUrl !== url && _0x6a04(finalUrl)) return finalUrl
    // 读不到真实直链：回退接口地址，避免整条源直接失败；
    // 部分宿主会直接返回音频流，此时接口地址本身仍可播放/下载
    return url
  }).catch(function(e) {
    // 加密/非法跳转由竞速继续尝试其他源；其余探测失败（超时/403/Range 不支持等）回退原地址
    if (e && e.code === 'BAD_LOCATION') throw e
    return url
  })
}

const _0x6c02 = function(source, musicInfo, quality) {
  var songId = _0x6a06(source, musicInfo)
  if (!songId) return Promise.reject(new Error(_g(19)))
  var template = _0x6d01[source]
  if (!template) return Promise.reject(new Error(_g(20)))
  // 档位逐级对应（standard/exhigh/lossless/hires/atmos/master），
  // 接口不认识的高档先按原档请求，失败退一档拿真实直链，是否达标仍由统一音质校验判定
  return _qTryLevel(quality, function(level) {
    var url = template.replace('{id}', encodeURIComponent(String(songId))).replace('{level}', encodeURIComponent(level))
    return _0x6a0a(url)
  })
}

// 念心TX接口 - tx (返回302直链)
var NIANXIN_TX_URL = _dec('nianxin_tx')
var _0x6c03 = function(source, musicInfo, quality) {
  if (source !== _g(100)) return Promise.reject(new Error(_g(21)))
  var songId = _0x6a06('tx', musicInfo)
  if (!songId) return Promise.reject(new Error(_g(22)))
  // 该接口通过302重定向返回音频直链，解析 Location 后返回真实音频地址
  return _qTryLevel(quality, function(level) {
    return _0x6a0a(NIANXIN_TX_URL + '?id=' + encodeURIComponent(String(songId)) + '&level=' + level + '&type=mp3')
  })
}

// 念心KG接口 - kg (返回302直链)
var NIANXIN_KG_URL = _dec('nianxin_kg')
var _0x6c06 = function(source, musicInfo, quality) {
  if (source !== _g(99)) return Promise.reject(new Error(_g(23)))
  var songId = _0x6a06('kg', musicInfo)
  if (!songId) return Promise.reject(new Error(_g(24)))
  return _qTryLevel(quality, function(level) {
    return _0x6a0a(NIANXIN_KG_URL + '?id=' + encodeURIComponent(String(songId)) + '&level=' + level + '&type=mp3')
  })
}

// gdstudio - 多平台支持 (wy/tx/kg/kw/mg)
var GDSTUDIO_SOURCE_MAP = { 'wy': 'netease', 'tx': 'qq', 'kg': 'kugou', 'kw': 'kuwo', 'mg': 'migu' }
const _0x6c0b = function(source, musicInfo, quality) {
  var gdSource = GDSTUDIO_SOURCE_MAP[source]
  if (!gdSource) return Promise.reject(new Error(_g(25)))
  var songId = source === _g(102) ? _0x6a05(musicInfo) : _0x6a06(source, musicInfo)
  if (!songId) return Promise.reject(new Error(_g(26)))
  // 该接口档位：128/320 为有损，740=普通无损，999=服务端支持的最高档（hi-res/母带）
  var brMap = { '128k': '128', '320k': '320', 'flac': '740', 'flac24bit': '999', 'hires': '999', 'atmos': '999', 'atmos_plus': '999', 'master': '999' }
  var br = brMap[quality] || '320'
  return _0x6a02(_dec('gdstudio') + '?types=url&source=' + gdSource + '&id=' + encodeURIComponent(String(songId)) + '&br=' + br, {
    method: 'GET',
  }).then(function(body) {
    // 接口会回传实际 size/br/type，交给统一校验直接判定，省一次体积探测
    if (body && body.url && _0x6a04(body.url)) {
      return { url: body.url, size: body.size, br: body.br, format: body.type || body.format }
    }
    throw new Error(_g(27))
  })
}

// 玉宁熙tx主接口 - tx (带APIKEY)
var YNX_TX_URL = _dec('ynx_tx')
var YNX_TX2_URL = _dec('ynx_tx2')
var YNX_APIKEY = _dec('ynx_apikey_a') + _dec('ynx_apikey_b')

// 校验玉宁熙返回的URL是否匹配请求的音质，避免音质降级
// 判定规则统一走 _qUrlHint：M500/C400 与 .mp3 视为有损档，请求无损时直接判不达标
var _checkYnxQuality = function(quality, url) {
  if (!url) return false
  return _qVerdict(quality, url, null).ok
}

var _0x6c01 = function(source, musicInfo, quality) {
  if (source !== _g(100)) return Promise.reject(new Error(_g(31)))
  var songmid = _0x6a06('tx', musicInfo)
  if (!songmid) return Promise.reject(new Error(_g(32)))
  // 音质映射为中文type参数
  // 臻品母带=master, 臻品全景声=atmos/atmos_plus/flac24bit, SQ无损=hires/flac, HQ高品质=320k, 低品质=128k
  var typeMap = { '128k': '低品质', '320k': 'HQ高品质', 'flac': 'SQ无损', 'hires': 'SQ无损', 'flac24bit': '臻品全景声', 'atmos': '臻品全景声', 'atmos_plus': '臻品全景声', 'master': '臻品母带' }
  var type = encodeURIComponent(typeMap[quality] || 'HQ高品质')
  // 主接口地址由资源表解码获得
  return _0x6a02(YNX_TX_URL + '?type=' + type + '&mid=' + encodeURIComponent(String(songmid)) + '&apikey=' + YNX_APIKEY, {
    method: 'GET',
  }).then(function(body) {
    if (body && body.code === 0 && body.data && body.data.music) {
      var musicUrl = body.data.music
      if (_0x6a04(musicUrl)) {
        if (_checkYnxQuality(quality, musicUrl)) return musicUrl
        throw new Error(_g(33))
      }
    }
    // 主接口失败，尝试次接口
    return _0x6a02(YNX_TX2_URL + '?mid=' + encodeURIComponent(String(songmid)), {
      method: 'GET',
    }).then(function(body2) {
      if (body2) {
        // 按档位依次尝试字段：无损以上（flac/flac24bit/hires/atmos/atmos_plus/master）先取无损字段，
        // 320k 取 HQ，128k 取标准；原来只判断 flac/flac24bit，hires/atmos/master 会掉到 320k 字段
        var kind = _qProfile(quality).kind
        var fields = ['song_play_url_hq', 'song_play_url_standard', 'song_play_url']
        if (kind >= 3) {
          fields = ['song_play_url_pq', 'song_play_url_sq', 'song_play_url_hq', 'song_play_url_standard', 'song_play_url']
        } else if (kind === 1) {
          fields = ['song_play_url_standard', 'song_play_url', 'song_play_url_fq']
        }
        for (var i = 0; i < fields.length; i++) {
          var url = body2[fields[i]]
          if (url && _0x6a04(url)) {
            if (_checkYnxQuality(quality, url)) return url
          }
        }
      }
      throw new Error(_g(34))
    })
  })
}

// 念心wy接口 - wy
var NIANXIN_WY_URL = _dec('nianxin_wy')

// 网易试听/会员限制识别：接口对黑胶VIP曲目只返回 30 秒片段或直接给出 VIP 提示，
// 这里统一转成一句简短原因，交给竞速逻辑换下一个源，避免把上游长文案原样抛给客户端
var _wyLimitedReason = function(body) {
  if (!body || typeof body !== 'object') return ''
  var msg = String(body.msg || body.message || '')
  if (/试听|VIP|黑胶|会员|购买|付费|版权/.test(msg)) return msg
  if (body.freeTrialInfo || body.freeTrial === true || body.trial === true || body.freeTrial === 1) return '仅可试听片段'
  return ''
}

var _0x6c08 = function(source, musicInfo, quality) {
  if (source !== _g(102)) return Promise.reject(new Error(_g(35)))
  var songId = musicInfo.songId || musicInfo.musicId || musicInfo.id || ''
  if (!songId) return Promise.reject(new Error(_g(36)))
  var levelMap = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'hires', 'hires': 'hires', 'atmos': 'dolby', 'atmos_plus': 'dolby', 'master': 'jymaster' }
  var level = levelMap[quality] || 'exhigh'
  return _0x6a02(NIANXIN_WY_URL + '?id=' + encodeURIComponent(String(songId)) + '&level=' + level, {
    method: 'GET',
  }).then(function(body) {
    var limited = _wyLimitedReason(body)
    if (limited) throw new Error('网易限制：' + limited + '（请更换音质或等待会员恢复）')
    if (body && body.code === 200 && body.url && _0x6a04(body.url)) {
      return { url: body.url.trim(), size: body.size, br: body.br, format: body.format || body.type }
    }
    throw new Error(_g(70) + (body && body.msg ? body.msg : '未返回有效链接'))
  })
}

// wwwweb - wy/kw (POST JSON，返回真实直链)
var WWWWEB_URL = _dec('wwwweb')
var _0x6c0a = function(source, musicInfo, quality) {
  if (source !== _g(102) && source !== _g(103)) return Promise.reject(new Error(_g(37)))
  var songId = _0x6a06(source, musicInfo)
  if (!songId) return Promise.reject(new Error(_g(38)))
  return _0x6a02(WWWWEB_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'lx-music-request/2.9.0' },
    body: JSON.stringify({ source: source, musicId: String(songId), quality: quality || '320k' }),
    timeout: 6000,
  }).then(function(body) {
    var limited = _wyLimitedReason(body)
    if (limited) throw new Error('网易限制：' + limited + '（请更换音质或等待会员恢复）')
    if (body && body.code === 200 && body.url && _0x6a04(body.url)) {
      return { url: body.url, size: body.size, br: body.br, format: body.format || body.type }
    }
    throw new Error(_g(71) + (body && body.message ? body.message : '未返回有效链接'))
  })
}

// ========== vkeys 腾讯直链 - tx ==========
// GET /music/tencent/song/link?mid=<songmid> 直接返回腾讯官方可播放直链（多为FLAC）
var VKEYS_TX_URL = _dec('vkeys_tx')
var _0x6c04 = function(source, musicInfo, quality) {
  if (source !== _g(100)) return Promise.reject(new Error(_g(43)))
  var songId = _0x6a06('tx', musicInfo)
  if (!songId) return Promise.reject(new Error(_g(44)))
  return _0x6a02(VKEYS_TX_URL + '?mid=' + encodeURIComponent(String(songId)), {
    method: 'GET',
    timeout: 6000,
  }).then(function(body) {
    var d = (body && body.data) || {}
    var u = d.url || d.link
    if (u && _0x6a04(u)) return { url: u, size: d.size, br: d.br || d.bitrate, format: d.format || d.type }
    if (body && body.url && _0x6a04(body.url)) return body.url
    throw new Error(_g(74) + (body && body.message ? body.message : '未返回有效链接'))
  })
}

// ========== 咪咕搜索播放 - mg ==========
// 音乐软件传入的咪咕ID多为copyrightId，需先经搜索接口换取18位contentId，
// 再调用 listenSong.do（该接口302重定向到咪咕官方音频直链，免费曲目可用）
var MIGU_SEARCH_URL = _dec('migu_search')
var MIGU_LISTEN_URL = _dec('migu_listen')

var _isContentId = function(id) {
  return /^\d{18}$/.test(String(id || ''))
}

var _0x6c0d = function(source, musicInfo, quality) {
  if (source !== _g(101)) return Promise.reject(new Error(_g(45)))
  // 咪咕档位：PQ=128k、HQ=320k、SQ=16bit 无损、ZQ=臻品(24bit/高解析)。
  // flac 对应 SQ；hires 及以上对应 ZQ——原先把 hires 也塞进 SQ，等于把高解析档请求成普通无损
  var toneMap = { '128k': 'PQ', '320k': 'HQ', 'flac': 'SQ', 'hires': 'ZQ', 'flac24bit': 'ZQ', 'atmos': 'ZQ', 'atmos_plus': 'ZQ', 'master': 'ZQ' }
  var toneFlag = toneMap[quality] || 'HQ'
  // 部分客户端同时传 contentId 与 copyrightId；优先保留 18 位 contentId，避免被 copyrightId 覆盖后重复搜索
  var rawId = musicInfo.contentId || musicInfo.songId || musicInfo.id || _0x6a06('mg', musicInfo)

  var buildListen = function(contentId, copyrightId) {
    var u = MIGU_LISTEN_URL + '?toneFlag=' + toneFlag + '&contentId=' + encodeURIComponent(String(contentId))
    if (copyrightId) u += '&copyrightId=' + encodeURIComponent(String(copyrightId))
    return u + '&netType=01&resourceType=2&formatType=' + toneFlag + '&channel=014000D'
  }

  // 调用 listenSong.do：免费曲目返回 302 直链（读取 Location），VIP 曲目返回 JSON 提示
  var resolveListen = function(contentId, copyrightId) {
    var listenUrl = buildListen(contentId, copyrightId)
    return _0x6a01(listenUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36',
        'Referer': _dec('migu_referer_app'),
      },
      timeout: 6000,
    }).then(function(resp) {
      var h = resp.headers || {}
      var loc = h.location || h.Location
      if (loc && _0x6a04(loc)) return loc
      var body = resp.body
      if (body && body.data && body.data.url && _0x6a04(body.data.url)) return body.data.url
      if (body && body.url && _0x6a04(body.url)) return body.url
      // JSON 响应说明无试听地址（多为 VIP 曲目）；否则视为已重定向到音频，直接返回接口地址
      if (body && typeof body === 'object' && (body.info || body.msg || body.code)) {
        throw new Error(_g(75) + (body.info || body.msg || '无试听地址'))
      }
      return listenUrl
    })
  }

  // 同时拿到18位contentId与独立copyrightId时可直接解析；否则走搜索补齐参数
  var rawCrid = musicInfo.copyrightId ? String(musicInfo.copyrightId) : ''
  if (_isContentId(rawId) && rawCrid && !_isContentId(rawCrid)) {
    return resolveListen(rawId, rawCrid)
  }

  var keyword = _0x6a08(musicInfo)
  if (!keyword) return Promise.reject(new Error(_g(46)))
  return _0x6a02(MIGU_SEARCH_URL + '?keyword=' + encodeURIComponent(keyword) + '&pageNo=1&pageSize=5', {
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36',
      'Referer': _dec('migu_referer'),
    },
    timeout: 6000,
  }).then(function(body) {
    var data = body && body.data
    var list = Array.isArray(data) ? data : (data && (data.list || data.results || data.items || data.data))
    if (!Array.isArray(list) || !list.length) throw new Error(_g(47))
    // 优先匹配同名同歌手，其次同名，最后取第一条
    var picked = null
    var wantName = String(musicInfo.name || musicInfo.songName || '')
    var wantSinger = String(musicInfo.singer || musicInfo.artist || '')
    for (var i = 0; i < list.length; i++) {
      var sameName = !wantName || String(list[i].songName || '') === wantName
      var sameSinger = !wantSinger || String(list[i].singer || '').indexOf(wantSinger) !== -1
      if (sameName && sameSinger) { picked = list[i]; break }
      if (!picked && sameName) picked = list[i]
    }
    if (!picked) picked = list[0]
    var contentId = picked.contentId || picked.songId || ''
    if (!contentId) throw new Error(_g(48))
    return resolveListen(contentId, picked.copyrightId || '')
  })
}

// ========== 收集の聚合接口 (tx) ==========
var SHOUJI_TX_URL = _dec('shouji_tx_a') + _dec('shouji_tx_b') + _dec('shouji_tx_c')

var _0x6c0f = function(source, musicInfo, quality) {
  if (source !== _g(100)) return Promise.reject(new Error(_g(51)))
  var songmid = _0x6a06('tx', musicInfo) || _0x6a05(musicInfo)
  if (!songmid) return Promise.reject(new Error(_g(52)))
  return _0x6a02(SHOUJI_TX_URL + '&mid=' + encodeURIComponent(String(songmid)), {
    method: 'GET',
    timeout: 10000,
  }).then(function(body) {
    var u = body && (body.url || (body.data && body.data.url)) || ''
    if (_0x6a04(u)) return u
    throw new Error(_g(53))
  })
}
// ========== v2.2.0 新增可用源 ==========

// oiapi咪咕 - mg 搜索式取链 (msg + br + n 参数)
var OIAPI_MIGU_URL = _dec('oiapi_migu')

var _0x6c12 = function(source, musicInfo, quality) {
  if (source !== _g(101)) return Promise.reject(new Error(_g(60)))
  var keyword = _0x6a08(musicInfo)
  if (!keyword) return Promise.reject(new Error(_g(61)))
  // 与咪咕官方口径一致：LQ=128k、HQ=320k、SQ=无损、ZQ=臻品(24bit)。
  // 高清档请求 SQ 等于降级，改为 ZQ；接口不认 ZQ 时会失败，由竞速换下一个源，不拿低档冒充
  var brMap = { '128k': 'LQ', '320k': 'HQ', 'flac': 'SQ', 'flac24bit': 'ZQ', 'hires': 'ZQ', 'atmos': 'ZQ', 'atmos_plus': 'ZQ', 'master': 'ZQ' }
  var br = brMap[quality] || 'HQ'
  return _0x6a02(OIAPI_MIGU_URL + '?msg=' + encodeURIComponent(keyword) + '&br=' + br + '&n=1', {
    method: 'GET',
    timeout: 6000,
  }).then(function(body) {
    var u = body && ((body.data && body.data.url) || body.url)
    if (u && _0x6a04(u)) return u
    throw new Error(_g(62))
  })
}

// 酷我官方mobi - kw (官方接口，响应最快~0.1s)
var _0x6d02 = _dec('kw_mobi')

var _0x6c13 = function(source, musicInfo, quality) {
  if (source !== _g(103)) return Promise.reject(new Error(_g(63)))
  var rid = _0x6a06('kw', musicInfo)
  if (!rid) return Promise.reject(new Error(_g(64)))
  // 该接口 br=flac 返回 48k AAC；无损档必须用 2000kflac（真 FLAC）
  var q = String(quality || '128k').toLowerCase()
  var lossless = q !== '128k' && q !== '320k'
  var br = q === '128k' ? '128kmp3' : (lossless ? '2000kflac' : '320kmp3')
  return _0x6a02(_0x6d02 + '?f=web&user=0&source=kwplayerhd_ar_6.6.6.6_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid=' + encodeURIComponent(String(rid)) + '&br=' + br, {
    method: 'GET',
    headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android) AppleWebKit/537.36' },
    timeout: 10000,
  }).then(function(body) {
    var data = body && body.data
    var u = data && data.url
    if (!u || !_0x6a04(u)) throw new Error(_g(79) + ((body && (body.msg || body.message)) || '获取失败'))
    // 校验实际返回格式与码率：该接口即便请求 2000kflac 也可能下发低码率 AAC，
    // 所以无损档必须真是 flac，且自报码率不低于该档位期望的 70%（flac 约 740、hi-res 约 1200）
    var fmt = _qFormat(data.format || '')
    var rate = _qNum(data.bitrate || data.br || 0)
    var prof = _qProfile(q)
    if (lossless) {
      if (fmt !== 'flac') throw new Error(_g(79) + _g(107))
      if (rate > 0 && rate < prof.kbps * 0.7) throw new Error(_g(79) + _g(107))
    } else if (q === '320k') {
      if (fmt !== 'flac' && !(rate >= 320)) throw new Error(_g(79) + _g(107))
    }
    return { url: u, size: data.size, br: rate, format: fmt }
  })
}

// 聆澜直连：启动配置成功后客户端直接访问上游，面板不转发音乐请求
var LL_PUBLIC_LIMIT = 700
var LL_SPONSOR_LIMIT = 850
var _llDay = ''
var _llCount = 0
var _spDay = ''
var _spCount = 0
var _llHighQuality = function(q) {
  q = String(q || '').toLowerCase()
  return q === 'hires' || q === 'atmos' || q === 'atmos_plus' || q === 'master'
}
var _fetchDirectLL = function(sponsor, source, musicInfo, quality) {
  var start = _runtimeConfigPromise || _loadRuntimeConfig()
  return start.then(function() {
    var endpoint = _dec(sponsor ? 'll_sponsor' : 'll_public')
    var credential = _dec(sponsor ? 'll_sponsor_key' : 'll_public_key')
    var songId = source === _g(103) ? _0x6a06('kw', musicInfo) : (typeof musicInfo === 'string' ? musicInfo : (_0x6a05(musicInfo) || (musicInfo && (musicInfo.songmid || musicInfo.songId || musicInfo.id)) || ''))
    if (!endpoint || !credential) throw _runtimeGenericError()
    var q = String(quality || '128k').toLowerCase()
    if (source === 'qs') {
      songId = typeof _xhQsTrackID === 'function' ? _xhQsTrackID(songId) : songId
      if (!songId) throw new Error('汽水音乐：请粘贴单曲分享链接里的 track_id（19 位数字）')
      // 聆澜赞助版汽水只到 flac，hires 会被上游 403；按可交付档位请求，避免整首失败
      if (q === 'hires') q = 'flac'
    }
    if (!songId) throw _runtimeGenericError()
    // 聆澜端点只到 /api，取链路由是 /api/music/url；漏拼这一段会拿到 404/接口清单
    var url = endpoint.replace(/\/+$/, '') + '/music/url?source=' + encodeURIComponent(source) + '&songId=' + encodeURIComponent(String(songId)) + '&quality=' + encodeURIComponent(q)
    return _0x6a02(url, { method: 'GET', timeout: 15000, headers: { 'X-API-Key': credential } }).then(function(body) {
      if (typeof body === 'string') { try { body = JSON.parse(body) } catch (e) { body = null } }
      var data = body && body.data ? body.data : body
      var u = data && (data.url || data.link)
      if (!u || !_0x6a04(u)) {
        // 上游把「曲目不存在」统一回 502，转成可操作提示；其它错误仍不暴露上游细节
        if (source === 'qs' && Number(body && body.code) === 502) {
          throw new Error('汽水音乐：没有找到这首歌，请确认是单曲分享链接里的 track_id')
        }
        throw _runtimeGenericError()
      }
      return { url: u, size: data.size || data.filesize, br: data.br || data.bitrate, format: data.format, quality: data.quality }
    }).catch(function(err) {
      // 参数类错误原样返回，方便用户照提示改分享链接；网络/上游错误仍统一收敛
      if (err && /^汽水音乐：/.test(String(err.message || ''))) throw err
      throw _runtimeGenericError()
    })
  })
}
var _0x6c14 = function(source, musicInfo, quality) {
  if (source !== _g(100) && source !== _g(103) && source !== _g(101) && source !== _g(102) && source !== 'qs') return Promise.reject(new Error(_g(39)))
  return _fetchDirectLL(false, source, musicInfo, quality)
}
var _0x6c15 = function(source, musicInfo, quality) {
  if (source !== _g(103) && source !== _g(99) && source !== _g(100) && source !== _g(102) && source !== _g(101) && source !== 'qs') return Promise.reject(new Error(_g(39)))
  return _fetchDirectLL(true, source, musicInfo, quality)
}

// ========== 星海音乐源 v3.2.18（自建聚合后端：wy/tx/kg/kw/mg/qs）==========
// 与其它源不同，星海要求先向 /lx/api/token.php 领取令牌（服务端 5 分钟有效，本地 4 分钟换新），
// 取链时带 X-Token + X-Client；令牌失效（auth.tk_mismatch / tk_error）时换新后重试一次。
var _xhBase = _dec('xinghai_api_base')
var _xhTokenURL = _xhBase + 'token.php'
var _xhClientTag = 'XingHaiMusicSource/v3.2.18 (Windows)'
// 星海的后端代号与 LX 平台代号不同（tx→qq、mg→migu）
var _xhSourceMap = { wy: 'wy', tx: 'qq', kw: 'kw', kg: 'kg', mg: 'migu', qs: 'qs' }
var _xhDeviceID = ''
var _xhToken = ''
var _xhTokenAt = 0
var _xhTokenPromise = null
var _XH_TOKEN_TTL = 4 * 60 * 1000

var _xhDevice = function() {
  if (!_xhDeviceID) {
    _xhDeviceID = 'lx-online-' + Math.random().toString(36).slice(2, 8) + String(Date.now()).slice(-4)
  }
  return _xhDeviceID
}

var _xhFetchToken = function() {
  return _0x6a02(_xhTokenURL + '?device_id=' + encodeURIComponent(_xhDevice()), {
    method: 'GET',
    timeout: 6000,
    headers: { 'User-Agent': 'lx-music', 'X-Client': _xhClientTag },
  }).then(function(body) {
    body = _jsonBody(body)
    var tk = body && body.data && body.data.token
    return typeof tk === 'string' ? tk : ''
  }).catch(function() { return '' })
}

var _xhEnsureToken = function(force) {
  if (!force && _xhToken && (Date.now() - _xhTokenAt) <= _XH_TOKEN_TTL) return Promise.resolve(_xhToken)
  if (!_xhTokenPromise) {
    _xhTokenPromise = _xhFetchToken().then(function(tk) {
      _xhTokenPromise = null
      if (tk) { _xhToken = tk; _xhTokenAt = Date.now() }
      return tk
    })
  }
  return _xhTokenPromise
}

var _xhNeedRefresh = function(body) {
  var a = body && body.auth
  if (!a) return false
  if (a.tk_mismatch === true) return true
  if (a.device_id === 'untrusted-token' || a.tk_error) return true
  return false
}

var _xhCall = function(url, retried) {
  return _xhEnsureToken(false).then(function(tk) {
    if (!tk) throw new Error('星海：获取服务端令牌失败')
    return _0x6a02(url, {
      method: 'GET',
      timeout: 8000,
      headers: { 'User-Agent': 'lx-music', 'X-Client': _xhClientTag, 'X-Token': tk },
    })
  }).then(function(body) {
    if (!retried && _xhNeedRefresh(body)) {
      _xhToken = ''
      _xhTokenAt = 0
      _xhTokenPromise = null
      return _xhEnsureToken(true).then(function() { return _xhCall(url, true) })
    }
    return body
  })
}

// 请求音质 → 星海音质名（星海没有 flac24bit / atmos_plus 档，按无损 / 全景声降一档请求）
var _xhQuality = function(quality) {
  var map = {
    '128k': '128k', '192k': '192k', '320k': '320k', 'flac': 'flac',
    'flac24bit': 'flac', 'hires': 'hires', 'atmos': 'atmos',
    'atmos_plus': 'atmos', 'master': 'master', 'spatial': 'spatial',
  }
  return map[String(quality || '128k').toLowerCase()] || '320k'
}

// 汽水音乐的直链是抖音加密流：必须把 data.key 拼到地址上，否则取回来的是加密文件
var _xhQsURL = function(data) {
  var d = data || {}
  var u = d.url || d.source_url || ''
  if (u && d.key && !/[?&]key=/.test(u)) {
    u += (u.indexOf('?') === -1 ? '?' : '&') + 'key=' + encodeURIComponent(d.key)
  }
  return u
}

// 汽水音乐没有公开搜索接口，面板拿到的是用户粘贴的 ID 或分享链接。
// 只有单曲分享链接里的 track_id 才是曲目 ID；视频/动态分享（ugc_video_id、/s/ 短链）取不到歌。
var _xhQsTrackID = function(raw) {
  var s = String(raw == null ? '' : raw).trim()
  if (!s) return ''
  var m = s.match(/track_id=(\d{5,25})/i)
  if (m) return m[1]
  if (/(?:ugc_video_id=|\/ugc_video|\/s\/)/i.test(s)) return ''
  if (/^\d{5,25}$/.test(s)) return s
  return ''
}

// 星海取链：一次请求直接拿到直链（后端按歌名 + 歌手或 songmid 聚合取链）
var _0x6c17 = function(source, musicInfo, quality) {
  var plat = _xhSourceMap[String(source)]
  if (!plat) return Promise.reject(new Error('星海：该脚本不支持当前平台'))
  if (!musicInfo) return Promise.reject(new Error('星海：缺少歌曲信息'))
  var params = { source: plat, quality: _xhQuality(quality) }
  if (plat === 'kg') {
    var hash = musicInfo.hash || musicInfo.songmid || musicInfo.id || ''
    if (!hash) return Promise.reject(new Error('星海：缺少酷狗歌曲 hash'))
    params.songmid = hash
    params.mainHash = hash
    params.albumId = musicInfo.albumId || musicInfo.album_id || ''
  } else {
    var mid = _0x6a06(String(source), musicInfo) || ''
    if (!mid) return Promise.reject(new Error('星海：缺少歌曲 ID'))
    // 汽水音乐只认单曲 track_id：用户常把整条分享链接粘进来，先归一化再请求，避免上游 502
    if (plat === 'qs') {
      var qsTrackID = _xhQsTrackID(mid)
      if (!qsTrackID) {
        return Promise.reject(new Error('汽水音乐：请粘贴单曲分享链接里的 track_id（19 位数字），视频/动态分享链接不能直接播放'))
      }
      mid = qsTrackID
    }
    params.songmid = String(mid)
    params.name = musicInfo.name || musicInfo.songName || ''
    params.singer = musicInfo.singer || musicInfo.artist || ''
    params.interval = musicInfo.interval || ''
    params.albumName = musicInfo.albumName || musicInfo.album || ''
  }
  var query = []
  for (var k in params) {
    if (!Object.prototype.hasOwnProperty.call(params, k)) continue
    var v = params[k]
    if (v === undefined || v === null || v === '') continue
    query.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
  }
  return _xhCall(_xhBase + '?' + query.join('&'), false).then(function(body) {
    body = _jsonBody(body)
    if (!body || body.code !== 200) {
      // 上游对「曲目不存在」统一回 502，无法区分是 ID 不存在还是临时故障：给出可操作的提示，不伪造成功
      if (plat === 'qs' && body && Number(body.code) === 502) {
        throw new Error('汽水音乐：没有找到这首歌，请确认是单曲分享链接里的 track_id')
      }
      throw new Error('星海：' + String((body && body.msg) || '接口未返回可用链接').trim())
    }
    var data = body.data || {}
    // 星海 v3.2.18 起把直链放在顶层（{code,url,key,quality}），旧版放在 data 里，两种结构都要兼容
    var payload = (data && (data.url || data.source_url)) ? data : body
    var playURL = plat === 'qs' ? _xhQsURL(payload) : (payload.url || payload.source_url || '')
    if (!_0x6a04(playURL)) throw new Error('星海：接口未返回可用直链')
    return { url: playURL, quality: payload.quality || data.quality || '', format: payload.format || data.format || '' }
  })
}

// ========== API 源列表 ==========
// tier: 1=第一梯队（立即请求），2=第二梯队（延迟 300ms 加入）
const _0x6b00 = [
  // 公网源
  { name: _g(0),       fetch: _0x6c01,       sources: [_g(100)], tier: 2 },
  { name: _g(1),     fetch: _0x6c02,     sources: [_g(103)], tier: 2 },
  { name: _g(2),       fetch: _0x6c03,   sources: [_g(100)], tier: 2 },
  { name: _g(3),    fetch: _0x6c04,     sources: [_g(100)], tier: 1 },
  { name: _g(5),       fetch: _0x6c06,   sources: [_g(99)], tier: 1 },
  { name: _g(7),        fetch: _0x6c08,   sources: [_g(102)], tier: 2 },
  { name: _g(9),       fetch: _0x6c0a,      sources: [_g(102), _g(103)], tier: 1 },
  { name: _g(10),     fetch: _0x6c0b,    sources: [_g(102)], tier: 2 },
  // v1.1.7 新增源
  { name: _g(12),     fetch: _0x6c0d,    sources: [_g(101)], tier: 1 },
  // v1.3.0 新增源
  { name: _g(14),       fetch: _0x6c0f,    sources: [_g(100)], tier: 1 },
  // v2.2.0 新增可用源 - oiapi咪咕 / 酷我mobi
  { name: _g(17),    fetch: _0x6c12,   sources: [_g(101)], tier: 2 },
  { name: _g(18),      fetch: _0x6c13,      sources: [_g(103)], tier: 1 },
  // v3.0.6 修复：聆澜端点只到 /api，取链路由是 /api/music/url；此前漏拼该段，误判上游不可用。
  // 修复后 QQ 与汽水实测 200–350ms，赞助版放第一梯队；QQ 不再等旧公网源 5s 超时。
  // 公益版实测只对汽水放行，QQ 会回 403；QQ 固定走赞助版，汽水普通档优先公益版。
  { name: '聆澜公益版', fetch: _0x6c14, sources: ['qs'], tier: 1 },
  { name: '聆澜赞助版', fetch: _0x6c15, sources: [_g(100), 'qs'], tier: 1 },
  // 星海：域名当前无法解析，保留实现作为最后兜底，不再承担主取链。
  { name: '星海',          fetch: _0x6c17,          sources: [_g(102), _g(100), _g(99), _g(103), _g(101), 'qs'], tier: 2 },
]

// ========== 核心逻辑：并发竞速策略 ==========
// 对同一平台的所有可用源同时发起请求，取最快返回的有效URL
// 每个源设置9秒超时，容忍慢速上游；任一成功即返回
var RACE_TIMEOUT = 9000

// 安全调用源取链：同步异常转为 rejected Promise，避免提前中断竞速计数
var _0x6b1c = function(apiSource, source, musicInfo, quality) {
  try {
    return apiSource.fetch(source, musicInfo, quality)
  } catch (e) {
    return Promise.reject(e)
  }
}

// 并发竞速：所有候选源同时请求，任一成功即返回
var _0x6b02 = function(candidates, source, musicInfo, quality, loose) {
  if (candidates.length === 0) {
    return Promise.reject(new Error(_g(65)))
  }
  // 一次歌曲请求共用 request_id，面板按请求聚合成功率（任取链成功即算成功）
  var requestId = 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  // 单源直接返回（带超时）
  if (candidates.length === 1) {
    var t0 = Date.now()
    var only = candidates[0]
    return _0x6a03(_0x6b1c(only, source, musicInfo, quality), RACE_TIMEOUT).then(function(value) {
      // 交付前统一音质核对：不达标视同该源失败（错误里带档位与实得格式/大小）
      return _qAccept(value, quality, musicInfo, loose)
    }).then(function(url) {
      _0x6b04(source, only.name, true, Date.now() - t0, quality, requestId)
      return url
    }, function(e) {
      _0x6b04(source, only.name, false, Date.now() - t0, quality, requestId)
      throw new Error(_0x6b19(only.name + ': ' + (e && e.message ? e.message : e)))
    })
  }
  // 多源并发竞速
  var errors = []
  var resolved = false
  var aborts = []
  var abortAll = function() {
    for (var k = 0; k < aborts.length; k++) {
      try { aborts[k]() } catch (e) {}
    }
    aborts = []
  }
  return new Promise(function(resolve, reject) {
    var pending = candidates.length
    var onSettled = function() {
      pending--
      if (pending === 0 && !resolved) {
        abortAll()
        // 全源失败时把请求档位写进错误，便于用户定位「哪一档拿不到」
        reject(new Error(_0x6b19('[档位 ' + quality + '] ' + _g(80) + errors.join('\n'))))
      }
    }
    for (var i = 0; i < candidates.length; i++) {
      (function(apiSource) {
        var t0 = Date.now()
        var raw = _0x6b1c(apiSource, source, musicInfo, quality)
        aborts.push(function() {
          try { if (raw && typeof raw.abort === 'function') raw.abort() } catch (e) {}
        })
        _0x6a03(raw, RACE_TIMEOUT).then(function(value) {
          if (resolved) return
          // 交付前统一音质核对：格式/大小不达标视同该源失败，继续等其他源
          return _qAccept(value, quality, musicInfo, loose).then(function(url) {
            if (resolved) return
            _0x6b04(source, apiSource.name, true, Date.now() - t0, quality, requestId)
            resolved = true
            abortAll()
            resolve(url)
          }, function(e) {
            if (resolved) return
            _0x6b04(source, apiSource.name, false, Date.now() - t0, quality, requestId)
            errors.push(apiSource.name + ': ' + (e && e.message ? e.message : e))
            onSettled()
          })
        }).catch(function(e) {
          // 走到这里只剩请求本身失败/超时（音质不达标已被上面的分支消化）
          if (resolved) return
          _0x6b04(source, apiSource.name, false, Date.now() - t0, quality, requestId)
          errors.push(apiSource.name + ': ' + (e && e.message ? e.message : e))
          onSettled()
        })
      })(candidates[i])
    }
  })
}

// TX 平台延迟并发：优先层立即启动，备用层延迟300ms加入竞速
var _0x6b03 = function(tier1, tier2, source, musicInfo, quality, loose) {
  if (tier1.length === 0 && tier2.length === 0) {
    return Promise.reject(new Error(_g(65)))
  }
  if (tier2.length === 0) return _0x6b02(tier1, source, musicInfo, quality, loose)
  if (tier1.length === 0) return _0x6b02(tier2, source, musicInfo, quality, loose)

  // 同一次歌曲请求的优先层与备用层共用 request_id
  var requestId = 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  var errors = []
  var resolved = false
  var settled = 0
  var totalPending = tier1.length + tier2.length
  var aborts = []
  var tier2Timer = null
  var abortAll = function() {
    for (var k = 0; k < aborts.length; k++) {
      try { aborts[k]() } catch (e) {}
    }
    aborts = []
  }

  return new Promise(function(resolve, reject) {
    var onSettled = function() {
      settled++
      if (settled === totalPending && !resolved) {
        if (tier2Timer) { clearTimeout(tier2Timer); tier2Timer = null }
        abortAll()
        // 全源失败时把请求档位写进错误，便于用户定位「哪一档拿不到」
        reject(new Error(_0x6b19('[档位 ' + quality + '] ' + _g(80) + errors.join('\n'))))
      }
    }
    var launch = function(apiSource) {
      if (resolved) return
      var t0 = Date.now()
      var raw = _0x6b1c(apiSource, source, musicInfo, quality)
      aborts.push(function() {
        try { if (raw && typeof raw.abort === 'function') raw.abort() } catch (e) {}
      })
      _0x6a03(raw, RACE_TIMEOUT).then(function(value) {
        if (resolved) return
        // 交付前统一音质核对：不达标视为该源失败，让备用层/其他源继续竞速
        return _qAccept(value, quality, musicInfo, loose).then(function(url) {
          if (resolved) return
          _0x6b04(source, apiSource.name, true, Date.now() - t0, quality, requestId)
          resolved = true
          if (tier2Timer) { clearTimeout(tier2Timer); tier2Timer = null }
          abortAll()
          resolve(url)
        }, function(e) {
          if (resolved) return
          _0x6b04(source, apiSource.name, false, Date.now() - t0, quality, requestId)
          errors.push(apiSource.name + ': ' + (e && e.message ? e.message : e))
          onSettled()
        })
      }).catch(function(e) {
        if (resolved) return
        _0x6b04(source, apiSource.name, false, Date.now() - t0, quality, requestId)
        errors.push(apiSource.name + ': ' + (e && e.message ? e.message : e))
        onSettled()
      })
    }

    // 优先层立即启动
    for (var i = 0; i < tier1.length; i++) launch(tier1[i])
    // 备用层延迟300ms启动，给优先层先发优势
    if (typeof setTimeout === 'function') {
      tier2Timer = setTimeout(function() {
        tier2Timer = null
        if (resolved) return
        for (var j = 0; j < tier2.length; j++) launch(tier2[j])
      }, 300)
    } else {
      for (var k = 0; k < tier2.length; k++) launch(tier2[k])
    }
  })
}

const _handleGetMusicUrl = function(source, musicInfo, quality, loose) {
  // 版本被面板停用（精确清单/版本下限）时拒绝所有请求，与面板说明对齐
  if (_scriptDisabled) {
    return Promise.reject(new Error(_disabledReason || _g(66)))
  }
  // 未填写 KEY 时仅允许 128k；有 KEY 时保持用户所选音质
  quality = _effectiveQuality(quality)
  // 请求音质不在平台支持列表时，自动降级到支持的最高档位
  quality = _normalizeQuality(source, quality)
  // 筛选支持该平台的源
  var candidates = []
  for (var i = 0; i < _0x6b00.length; i++) {
    if (_0x6b00[i].sources.indexOf(source) !== -1) {
      candidates.push(_0x6b00[i])
    }
  }
  // 聆澜调度：普通音质优先公益版；高音质或公益额度耗尽才用赞助版。
  // 同一请求只保留一个聆澜源，避免同时消耗两个每日额度。
  var llPublicUsable = _llCount < LL_PUBLIC_LIMIT
  // 公益版对 QQ 全档回 403、对汽水只放行 128k；其余走赞助版。
  var llSponsorUsable = _spCount < LL_SPONSOR_LIMIT && (source === _g(100) || (source === 'qs' && quality !== '128k') || _llHighQuality(quality) || !llPublicUsable)
  var llPublicChosen = llPublicUsable && source === 'qs' && quality === '128k'
  candidates = candidates.filter(function(c) {
    if (c.name === '聆澜公益版') return llPublicChosen
    if (c.name === '聆澜赞助版') return llSponsorUsable
    return true
  })
  // 面板已下线的接口（多数只返回试听片段）不再参与竞速，避免白白消耗上游配额
  if (_disabledSources.length > 0) {
    candidates = candidates.filter(function(c) {
      return _disabledSources.indexOf(c.name) === -1
    })
  }
  if (candidates.length === 0) {
    return Promise.reject(new Error(_g(81) + source))
  }
  // 按面板统计的请求速度（平均响应时间）重排优先级：快者先发
  candidates = _0x6b0a(candidates, source)
  // 跳过处于熔断期的接口；若全部处于熔断期则回退全部，避免无法播放
  var healthy = []
  for (var h = 0; h < candidates.length; h++) {
    if (!_0x6b1a(candidates[h].name)) healthy.push(candidates[h])
  }
  if (healthy.length > 0) candidates = healthy
  // 所有平台统一分为两个请求梯队：第一梯队立即发起，第二梯队延迟 300ms 加入
  var tier1 = []
  var tier2 = []
  for (var j = 0; j < candidates.length; j++) {
    if (candidates[j].tier === 2) tier2.push(candidates[j])
    else tier1.push(candidates[j])
  }
  return _0x6b03(tier1, tier2, source, musicInfo, quality, loose).then(function(url) {
    return _0x6a09(_0x6a0b(url))
  })
}

// 档位回退链：先往低档试（省流量），再往高档试（上游只给无损时也能出声），
// 最后 _0x6b01 还会用最低档做一次宽松兜底，尽量保证每次请求都能播放。
var _qualityFallbacks = function(source, quality) {
  var list = _PLATFORM_QUALITYS[source] || _QUALITYS
  var idx = list.indexOf(quality)
  var out = []
  if (idx < 0) return out
  for (var i = idx - 1; i >= 0; i--) out.push(list[i])
  for (var j = idx + 1; j < list.length; j++) out.push(list[j])
  return out
}
var _0x6b01 = function(source, musicInfo, quality) {
  return (_runtimeConfigPromise || _loadRuntimeConfig()).then(function() {
    var q = _normalizeQuality(source, quality)
    var chain = [q].concat(_qualityFallbacks(source, q))
    var attempt = function(i, lastErr) {
      // 声明档位全部失败后，再用最低档做一次宽松兜底：只要拿到音频直链就播放，
      // 不再因为「实得档位/体积低于请求」而把整首歌判死。
      if (i > chain.length) return Promise.reject(lastErr)
      var loose = i === chain.length
      var tier = loose ? '128k' : chain[i]
      return _handleGetMusicUrl(source, musicInfo, tier, loose).catch(function(err) {
        // 音质不达标、超时、接口失败都继续试下一档；只有缺歌/缺 ID 等确定性错误才直接失败。
        // 单源平台（汽水）的错误不带「档位 」前缀，也必须能降级。
        var msg = err && err.message ? String(err.message) : ''
        var fatal = /缺少|没有找到|不存在|未找到|未登录|无权限|未授权|授权失败|已停用|已失效|黑名单/.test(msg)
        if (fatal) throw err
        return attempt(i + 1, err)
      })
    }
    return attempt(0, null)
  })
}

// ========== _0x6b10 对象（对齐官方示例结构）==========
const _0x6b10 = {
  [_g(103)]: {
    [_g(98)]: function(musicInfo, quality) {
      return _0x6b01('kw', musicInfo, quality)
    },
  },
  [_g(99)]: {
    [_g(98)]: function(musicInfo, quality) {
      return _0x6b01('kg', musicInfo, quality)
    },
  },
  [_g(100)]: {
    [_g(98)]: function(musicInfo, quality) {
      return _0x6b01('tx', musicInfo, quality)
    },
  },
  [_g(102)]: {
    [_g(98)]: function(musicInfo, quality) {
      return _0x6b01('wy', musicInfo, quality)
    },
  },
  [_g(101)]: {
    [_g(98)]: function(musicInfo, quality) {
      return _0x6b01('mg', musicInfo, quality)
    },
  },
  qs: {
    [_g(98)]: function(musicInfo, quality) {
      return _0x6b01('qs', musicInfo, quality)
    },
  },
}

// 注册应用 API 请求事件
// 官方约定：回调必须返回 Promise；此处对平台缺失/参数缺失/同步异常全部兜底为 Promise.reject，
// 避免同步抛错掩盖真实原因（初始化与请求阶段的异常在部分宿主中会导致脚本判定失败）
on(EVENT_NAMES.request, function(params) {
  try {
    var source = params ? params.source : ''
    var action = params ? params.action : ''
    var info = (params && params.info) || {}
    switch (action) {
      case _g(98): {
        var api = _0x6b10[source]
        if (!api || typeof api[_g(98)] !== 'function') {
          return Promise.reject(new Error(_g(82) + source))
        }
        if (!info.musicInfo) {
          return Promise.reject(new Error(_g(67)))
        }
        return api[_g(98)](info.musicInfo, info.type).catch(function(err) {
          _0x6b0f(err)
          return Promise.reject(err)
        })
      }
      default:
        _0x6b0e('action(' + action + ') not support')
        return Promise.reject(new Error(_g(68)))
    }
  } catch (e) {
    return Promise.reject(e)
  }
})

// ========== 更新检查 ==========
// 脚本初始化时异步检查面板是否有新版本，若有则发送 updateAlert 事件
// 参考文档: https://www.lxmusic.cn/docs/music-source/
var SCRIPT_VERSION = 'v3.1.0LTS'

// 版本号格式：版本号-YYMMDD[-fix][-LTS]，如 v2.2.2-261030-fix（也兼容 2.2.2、1.2.3RC1、3.0.0RC2、3.1.0LTS）
// 比较顺序：核心数字逐段 → RC 序号（RC1 < RC2 < 正式版）→ 日期（阈值带日期时才比较）→ fix 补丁级
var _parseVersion = function(v) {
  var s = String(v || '').trim().replace(/^v/i, '')
  var m = /^(\d+(?:\.\d+)*)(?:RC(\d+))?(?:-(\d{6}))?(-fix)?(-?LTS)?$/i.exec(s)
  if (!m) return { nums: [], rc: 0, hasRC: false, date: 0, hasDate: false, fix: 0, hasFix: false, lts: 0 }
  return {
    nums: m[1].split('.').map(function(n) { return parseInt(n, 10) || 0 }),
    rc: m[2] ? parseInt(m[2], 10) : 0,
    hasRC: m[2] !== undefined,
    date: m[3] ? parseInt(m[3], 10) : 0,
    hasDate: m[3] !== undefined,
    fix: m[4] ? 1 : 0,
    hasFix: m[4] !== undefined,
    lts: m[5] ? 1 : 0
  }
}

// v2 是阈值（停用版本）：阈值只写到版本号时（如 2.2.2），忽略日期与 fix，
// 使 2.2.2-261030、1.2.3RC1 等版本号都不大于 2.2.2；阈值带日期时再按日期/fix 精确比较。
// RC 序号始终参与比较，确保 v3.0.0RC1 与 v3.0.0RC2 不会被当成同一版本。
var _compareVersion = function(v1, v2) {
  var a = _parseVersion(v1)
  var b = _parseVersion(v2)
  var len = Math.max(a.nums.length, b.nums.length)
  for (var i = 0; i < len; i++) {
    var na = a.nums[i] || 0
    var nb = b.nums[i] || 0
    if (na > nb) return 1
    if (na < nb) return -1
  }
  if (a.hasRC !== b.hasRC) return a.hasRC ? -1 : 1
  if (a.hasRC && a.rc !== b.rc) return a.rc > b.rc ? 1 : -1
  if (b.hasDate) {
    if (a.date !== b.date) return a.date > b.date ? 1 : -1
    if (a.fix !== b.fix) return a.fix > b.fix ? 1 : -1
  }
  if (a.lts !== b.lts) return a.lts > b.lts ? 1 : -1
  return 0
}

// ========== 消息收集器 ==========
// LX 文档硬性限制：updateAlert 每次运行脚本只能调用一次（官方 preload 再次调用直接 reject）。
// 因此广播/定向通知/停用提示/更新日志/用户ID 全部先入队，最后合并为唯一一条弹窗。
var _pendingMsgs = []
// 本次运行是否已经发送过 updateAlert（官方限制每次运行只能弹一次）
var _alertSent = false
var _0x6b0b = function(text) {
  if (!text) return
  // 已弹过更新提示后不再入队：LX 不允许第二次 updateAlert，避免消息堆积
  if (_alertSent) return
  _pendingMsgs.push(String(text))
}
// 合并收集到的全部消息并只发送一次 updateAlert（总量截断 1024 字符）
var _0x6b0c = function(updateUrl) {
  if (_alertSent) {
    _pendingMsgs = []
    return false
  }
  if (_pendingMsgs.length === 0) return false
  var log = _pendingMsgs.join('\n\n')
  if (log.length > 1024) log = log.substring(0, 1024)
  _pendingMsgs = []
  // 无论成功与否都标记已发送：重复调用必然被官方拒绝，无需再次尝试
  _alertSent = true
  // 始终携带 updateUrl 字段（无更新地址时为空串）：与可正常弹窗的 v2.2.2 行为一致
  var data = { log: log, updateUrl: updateUrl || '' }
  if (typeof send !== 'function') {
    _0x6b16('fail', '客户端不支持 updateAlert')
    return true
  }
  try {
    var ret = send(EVENT_NAMES.updateAlert, data)
    // 投递结果回传面板，悬停「弹窗投递」可诊断客户端开关状态
    if (ret && typeof ret.then === 'function') {
      ret.then(function() {
        _0x6b16('ok')
      }, function(e) {
        _0x6b16('fail', e && e.message ? e.message : e)
      })
    } else {
      _0x6b16('ok')
    }
  } catch (e) {
    _0x6b16('fail', e && e.message ? e.message : e)
  }
  return true
}

// ========== 音质档位（统一 8 档）==========
// 面板与音源共用同一组标识，顺序即音质高低：128k < 320k < flac < flac24bit < hires < atmos < atmos_plus < master
var _QUALITYS = ['128k', '320k', 'flac', 'flac24bit', 'hires', 'atmos', 'atmos_plus', 'master']
var _QUALITY_RANK = _QUALITYS.slice()
// 各平台实际支持的音质（与赞助版/各接口能力对齐）
var _PLATFORM_QUALITYS = {
  // 只声明上游实际能交付的档位：QQ 的母带/臻品母带与 Hi-Res 需要额外授权，
  // 普通 KEY 必然失败，故不再声明；臻品 2.0/臻品以 atmos_plus/atmos 表示。
  tx: ['128k', '320k', 'flac', 'atmos', 'atmos_plus'],
  wy: ['128k', '320k', 'flac', 'flac24bit', 'hires', 'atmos', 'master'],
  kg: ['128k', '320k', 'flac', 'flac24bit', 'hires', 'atmos', 'master'],
  kw: ['128k', '320k', 'flac', 'flac24bit', 'hires'],
  // 咪咕最高实测到 Hi-Res（flac 容器），flac24bit 上游不提供
  mg: ['128k', '320k', 'flac', 'hires'],
  // 汽水音乐：聆澜赞助版实测 128k/320k/flac 可用，hires 被上游 403，只声明到 flac
  qs: ['128k', '320k', 'flac'],
}
// 请求音质不在平台支持列表时，降级到该平台支持的最高可用档位
var _normalizeQuality = function(source, quality) {
  var list = _PLATFORM_QUALITYS[source] || _QUALITYS
  var q = String(quality || '').toLowerCase()
  if (q && list.indexOf(q) !== -1) return q
  var idx = _QUALITY_RANK.indexOf(q)
  if (idx < 0) return list[list.length - 1]
  for (var i = idx - 1; i >= 0; i--) {
    if (list.indexOf(_QUALITY_RANK[i]) !== -1) return _QUALITY_RANK[i]
  }
  return list[0]
}

// 对外声明的音质列表：匿名源最多声明 320k，普通音质无需申请 KEY；
// 有 KEY 时保持平台完整音质列表。
var _advertisedQualitys = function(platform) {
  return ACCESS_KEY ? (_PLATFORM_QUALITYS[platform] || _QUALITYS) : ['128k', '320k']
}

// ========== 版本停用 / 请求速度优先级（面板 check_update 下发）==========
// 停用标志：命中精确停用清单或版本低于下限时置真，后续所有请求直接拒绝
var _scriptDisabled = false
// 不可用原因：停用/拉黑/KEY 无效时写入，播放失败提示与更新弹窗均展示
var _disabledReason = ''
// KEY 无效提示只入队一次，避免每次上报 403 都重复叠加弹窗内容
var _keyInvalidReported = false
// 请求速度优先级：平台 => 按平均响应时间升序的接口名数组
var _sourcePriority = {}
// 面板已下线的接口名：不下发后不再参与竞速（只返回试听片段的接口由面板自动下线）
var _disabledSources = []
// 按面板下发的速度优先级排序候选源（未记录的接口排尾；无数据保持原顺序）
var _0x6b0a = function(candidates, source) {
  var order = _sourcePriority ? _sourcePriority[source] : null
  if (!order || order.length === 0) return candidates
  var idx = {}
  for (var i = 0; i < order.length; i++) idx[order[i]] = i
  return candidates.slice().sort(function(a, b) {
    var ia = idx[a.name] !== undefined ? idx[a.name] : 9999
    var ib = idx[b.name] !== undefined ? idx[b.name] : 9999
    return ia - ib
  })
}

// 面板开关字段宽松判定：兼容 bool / 数字 / 字符串（"0"、"false" 视为关闭）
var _isOn = function(v) {
  if (v === true) return true
  if (v === false || v === null || v === undefined) return false
  if (typeof v === 'number') return v !== 0
  var s = String(v).toLowerCase()
  return s !== '' && s !== '0' && s !== 'false' && s !== 'off' && s !== 'no'
}

// 面板轮询状态：首次拉取后改用 no_notify=1，避免定时刷新吞掉管理员推送消息
var _panelBusy = false
var _panelPolled = false
var _panelTimer = null
var _panelRetried = false
var _checkFailReported = false

// 更新检查失败诊断：写入 alert_state，面板悬停可见（去重，避免轮询刷屏）
var _0x6b18 = function(msg) {
  if (_checkFailReported) return
  _checkFailReported = true
  _0x6b16('fail', _g(114) + String(msg || '').substring(0, 160))
}

// 首次检查失败时重试一次（8 秒后），规避启动期瞬时网络失败
var _0x6b1d = function() {
  if (_panelRetried) return
  _panelRetried = true
  if (typeof setTimeout !== 'function') return
  setTimeout(function() {
    try { _0x6b0d() } catch (e) {}
  }, 8000)
}

// 拉取面板规则与通知（可重复执行：启动时一次，之后每 60 秒刷新一次）
var _0x6b0d = function() {
  if (!_panelBase) return
  if (_panelBusy) return
  // 从上报地址推导出面板 API 地址（兼容 /report 与 /report.php）
  var path = '/api?action=check_update'
  if (!_panelPathURL(path)) return
  // 附带用户标识与设备特征，便于面板统计、身份识别与定向下发
  path += _g(88) + encodeURIComponent(_userId || '')
  if (_clientType) path += '&client_type=' + encodeURIComponent(_clientType)
  if (_cachedClientIp) path += '&client_ip=' + encodeURIComponent(_cachedClientIp)
  if (_deviceFp) path += _g(106) + encodeURIComponent(_deviceFp)
  // 上报本机音源版本，面板按该版本号判断是否停用
  path += '&script_version=' + encodeURIComponent(SCRIPT_VERSION)
  // 携带使用授权 KEY，面板据此识别身份并判断 KEY 是否有效
  path += '&key=' + encodeURIComponent(ACCESS_KEY)
  // 定时刷新只同步规则：不消费面板待推送消息，留给下次启动的首次拉取
  if (_panelPolled) path += '&no_notify=1'
  _panelBusy = true
  _panelRequest(path, { method: 'GET', timeout: 5000 }, true).then(function(resp) {
    _panelBusy = false
    var body = resp && resp.body
    // 5xx 视为主地址暂时不可用，切换备用地址（下次刷新即生效）
    if (resp && resp.statusCode >= 500) _panelSwitchFallback()
    // 移动版部分客户端返回 JSON 字符串，需自行解析；解析失败直接跳过本次检查
    if (typeof body === 'string') {
      try { body = JSON.parse(body) } catch (e) { body = null }
    }
    if (!body || typeof body !== 'object') {
      _0x6b0f('[HeiMusic] 面板响应无法解析，跳过本次更新检查')
      _0x6b18('面板响应无法解析')
      _0x6b1d()
      return
    }
    _panelPolled = true
    _panelRetried = false
    _checkFailReported = false
    // 维护模式：优先使用面板下发的维护原因（含预计完成时间），避免误显示版本失效
    var maintenanceReason = ''
    if (body.maintenance === true) {
      var maintEnd = body.maintenance_end ? String(body.maintenance_end) : ''
      maintenanceReason = String(body.disabled_reason || body.message || '')
      if (!maintenanceReason) {
        maintenanceReason = maintEnd ? '音源正在维护，预计完成时间：' + maintEnd : '音源正在维护，请稍后再试'
      } else if (maintEnd && maintenanceReason.indexOf(maintEnd) === -1) {
        maintenanceReason += '\n预计完成时间：' + maintEnd
      }
      if (body.maintenance_message) maintenanceReason += '\n维护内容：' + body.maintenance_message
      if (body.maintenance_url) maintenanceReason += '\n详情：' + body.maintenance_url
    }
    // KEY 无效/被停用：不再处理广播/通知/版本，直接提示到面板申请
    if (body.key_invalid === true) {
      _scriptDisabled = true
      if (!_keyInvalidReported) {
        _keyInvalidReported = true
        _disabledReason = String(body.message || '请到面板申请 KEY 后使用音源')
        _0x6b0b(_disabledReason)
      }
      _0x6b0c(body.updateUrl || '')
      return
    }
    // 采纳面板发放的用户ID（当前即 KEY）
    if (body.userId) _userId = String(body.userId)
    // 面板「随更新提示展示用户ID」开关状态（用于失败提示兜底）
    _pushUserIdOn = _isOn(body.push_user_id)
    // 用户ID文案最先入队：合并日志超过 1024 字被截断时 ID 仍保留（v2.2.2-261030-fix）
    if (_pushUserIdOn && _userId) {
      _0x6b0b('你的 KEY：' + _userId)
    }
    // 版本停用判断：面板按上报的 SCRIPT_VERSION 判定为准；停用清单/下限为旧面板兜底。
    // 停用清单每项均为「版本上限」：本机版本号小于等于该项即停用
    // （如停用 2.2.2，则 1.1.1、2.2.1、1.2.3RC1、2.2.2-261030 全部停用）。
    // 停用提示优先入队，避免被广播/通知挤占 1024 字截断后丢失
    var disabled = body.disabled_versions
    var isDisabled = body.disabled === true
    if (!isDisabled && Object.prototype.toString.call(disabled) === '[object Array]') {
      for (var dv = 0; dv < disabled.length; dv++) {
        if (disabled[dv] && _compareVersion(SCRIPT_VERSION, disabled[dv]) <= 0) { isDisabled = true; break }
      }
    }
    var below = body.disabled_below ? String(body.disabled_below) : ''
    if (!isDisabled && below && _compareVersion(SCRIPT_VERSION, below) <= 0) isDisabled = true
    if (isDisabled) {
      _scriptDisabled = true
      // 维护模式优先展示维护原因，绝不回退到「此版本已失效」
      _disabledReason = maintenanceReason || String(body.disabled_reason || '此版本已失效，请更新音源')
      _0x6b0b(_disabledReason)
    }
    // 面板公告（广播）与定向通知 —— 先入队，最后统一弹出
    _0x6b0b(body.broadcast)
    _0x6b0b(body.notify)
    // 按请求速度排序的接口优先级（v2.2.1+）
    if (body.source_priority && typeof body.source_priority === 'object') {
      _sourcePriority = body.source_priority
    }
    // 已下线接口清单（面板自动识别或管理员手动下线）
    if (body.disabled_sources && typeof body.disabled_sources.length === 'number') {
      _disabledSources = Array.prototype.slice.call(body.disabled_sources).map(String)
    }
    // 用户黑名单：命中后拒绝该用户所有请求，并推送提示
    if (_isOn(body.blacklisted)) {
      _scriptDisabled = true
      var blacklistText = _blacklistErrorText(body)
      _disabledReason = blacklistText || '由于某些原因，您目前无法使用该音源，请携带 KEY 找群主解决'
      _0x6b0b(_disabledReason)
    }
    // 更新日志（停用状态只提示更新音源，同时附带面板配置的更新地址）
    var updateUrl = ''
    if (isDisabled) {
      updateUrl = body.updateUrl || ''
    } else if (body.version && _compareVersion(body.version, SCRIPT_VERSION) > 0) {
      // v3.0.0RC5：版本号放在推送内容最前面，更新日志跟在后面；
      // 原来无日志时才显示版本号，用户看不到「这次更新到哪个版本」
      _0x6b0b('发现新版本 ' + body.version)
      _0x6b0b(body.log)
      updateUrl = body.updateUrl || ''
    }
    // 唯一一次 updateAlert：合并广播/通知/停用/更新/用户ID
    _0x6b0c(updateUrl)
  }).catch(function(e) {
    // 更新检查失败不影响正常使用；回传诊断并重试一次
    _panelBusy = false
    _0x6b0f('[HeiMusic] 更新检查失败：' + (e && e.message ? e.message : e))
    _0x6b18(e && e.message ? e.message : e)
    _0x6b1d()
  })
}

// 每 60 秒轮询一次面板（±5 秒抖动），加快用户ID与规则下发刷新
var _0x6b14 = function() {
  if (typeof setTimeout !== 'function') return
  // 测试环境不挂常驻定时器，由用例显式调用 refreshPanel
  if (typeof globalThis !== 'undefined' && globalThis.__HM_TEST__) return
  try { if (_panelTimer) clearTimeout(_panelTimer) } catch (e) {}
  _panelTimer = setTimeout(function() {
    try { _0x6b0d() } catch (e) {}
    _0x6b14()
  }, 55000 + Math.floor(Math.random() * 10000))
}

// 脚本初始化完成后发送 inited 事件告知应用
// 官方约定：send(inited) 之前任何异常都会导致脚本初始化失败，
// 因此先计算不依赖网络的本地标识（均 try/catch 兜底），再发送 inited；
// IP 探测与面板检查等网络初始化全部放在 inited 之后
try { _0x6b07() } catch (e) {}
try { _0x6b12() } catch (e) {}
try { _0x6b06() } catch (e) {}
var _initedSources = {
  [_g(103)]: {
    name: '酷我音乐',
    type: 'music',
    actions: [_g(98)],
    qualitys: _advertisedQualitys('kw'),
  },
  [_g(99)]: {
    name: '酷狗音乐',
    type: 'music',
    actions: [_g(98)],
    qualitys: _advertisedQualitys('kg'),
  },
  [_g(100)]: {
    name: 'QQ音乐',
    type: 'music',
    actions: [_g(98)],
    qualitys: _advertisedQualitys('tx'),
  },
  [_g(102)]: {
    name: '网易云音乐',
    type: 'music',
    actions: [_g(98)],
    qualitys: _advertisedQualitys('wy'),
  },
  [_g(101)]: {
    name: '咪咕音乐',
    type: 'music',
    actions: [_g(98)],
    qualitys: _advertisedQualitys('mg'),
  },
}
// 汽水音乐在桌面端与移动端都声明：取链走聆澜/星海直连，不依赖宿主是否内置该平台
_initedSources.qs = {
  name: '汽水音乐',
  type: 'music',
  actions: [_g(98)],
  qualitys: _advertisedQualitys('qs'),
}
send(EVENT_NAMES.inited, {
  sources: _initedSources,
})
// 启动只发起一次固定配置请求；配置失败时音乐请求保持拒绝
var _runtimeBoot = _loadRuntimeConfig()
_runtimeBoot.catch(function() {})

// 先完成公网 IP 探测，再同时发起 IP 上报与面板检查：
// check_update 与 action=ip 使用同一个 client_ip，避免反代场景下所有用户落到代理 IP 而共享用户ID
var _bootAfterIp = function() {
  _ipReady = true
  try { _0x6b15() } catch (e) {}
  try { _0x6b0d() } catch (e) {}
  try { _0x6b14() } catch (e) {}
}
var _bootIp = null
_runtimeBoot.then(function() {
  try { _bootIp = _0x6b08() } catch (e) {}
  if (_bootIp && typeof _bootIp.then === 'function') return _bootIp
  return ''
}).then(_bootAfterIp, function() {})

// ===== 测试钩子（仅沙箱回归测试显式开启；LX 环境不定义 __HM_TEST__，自动跳过） =====
if (typeof globalThis !== 'undefined' && globalThis.__HM_TEST__) {
  globalThis.__hm_test = {
    version: SCRIPT_VERSION,
    API_SOURCES: _0x6b00,
    isValidUrl: _0x6a04,
    handleGetMusicUrl: _0x6b01,
    loadRuntimeConfig: _loadRuntimeConfig,
    fetchDirectLL: _fetchDirectLL,
    fetchOiapiMigu: _0x6c12,
    fetchMigu: _0x6c0d,
    fetchSodaURL: _xhQsURL,
    qsTrackID: _xhQsTrackID,
    fetchKwMobi: _0x6c13,
    fetchNianxinKw: _0x6c02,
    fetchNianxinTx: _0x6c03,
    fetchNianxinKg: _0x6c06,
    normalizeUrl: _0x6a09,
    normalizeQuality: _normalizeQuality,
    QUALITYS: _QUALITYS,
    PLATFORM_QUALITYS: _PLATFORM_QUALITYS,
    sortByPriority: function(c, s) { return _0x6b0a(c, s) },
    setPriority: function(p) { _sourcePriority = p },
    isDisabled: function() { return _scriptDisabled },
    handleReportResponse: _0x6b13,
    getUserId: function() { return _userId },
    getDeviceFp: function() { return _deviceFp },
    refreshPanel: _0x6b0d,
    compareVersion: _compareVersion,
    reportIp: _0x6b15,
    isSourceCooling: _0x6b1a,
    markSourceHealth: _0x6b1b,
    raceCandidates: _0x6b02,
    hasAlertSent: function() { return _alertSent },
    isPushIdOn: _isOn,
    getKey: function() { return ACCESS_KEY },
    isAnonymous: function() { return !ACCESS_KEY },
    effectiveQuality: _effectiveQuality,
    advertisedQualitys: _advertisedQualitys,
    platformQualitys: function(platform) { return (_PLATFORM_QUALITYS[platform] || []).slice() },
    panelURL: _panelURL,
    // 音质校验相关的纯函数，便于离线脚本回归（不参与 LX 运行时逻辑）
    qualityExpect: _qProfile,
    qualityLevel: _0x6a07,
    qualityLevelChain: _qLevelChain,
    verdictQuality: _qVerdict,
    checkQuality: _qCheck,
    acceptQuality: _qAccept,
    formatOf: _qFormat,
    formatKindOfUrl: _qUrlHint,
    minBytesOf: _qMinBytes,
    qualityContext: _qContext,
    probeMedia: _qProbeMedia,
  }
}
})()
