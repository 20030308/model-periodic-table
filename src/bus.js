/**
 * 插件内部轻量事件总线：连接波纹画布、近场追光边框、推理滑轨、模型胶囊与像素伙伴舞台。
 * 全程驻留插件闭包，不向 window 挂载全局状态，所有订阅随组件卸载自动释放。
 */

const channels = new Map()

export function emitFacetEvent(name, payload) {
  const listeners = channels.get(name)
  if (!listeners || listeners.size === 0) return
  for (const fn of listeners) {
    try {
      fn(payload)
    } catch {
      /* 单个消费者异常不影响其余模块 */
    }
  }
}

export function onFacetEvent(name, listener) {
  let listeners = channels.get(name)
  if (!listeners) {
    listeners = new Set()
    channels.set(name, listeners)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) channels.delete(name)
  }
}
