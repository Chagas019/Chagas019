import { ANDROID, digitaisAndroid } from '@/lib/servidor/lojas'

export const dynamic = 'force-dynamic'

/** Prova ao Android que o app da Play Store e este site são da mesma pessoa. Sem isto, o app abre com a barra do navegador. */
export const GET = () => Response.json(
  digitaisAndroid().length ? [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: ANDROID, sha256_cert_fingerprints: digitaisAndroid() } }] : [],
  { headers: { 'cache-control': 'public, max-age=300' } })
