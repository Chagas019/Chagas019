export const ANDROID = 'com.chagas019.ovi'

/** Impressões digitais (públicas) dos certificados que assinam o app, separadas por vírgula. */
export const digitaisAndroid = () => (process.env.OVI_ANDROID_DIGITAIS ?? '').split(',').map((d) => d.trim().toUpperCase()).filter((d) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(d))
