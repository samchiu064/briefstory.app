import { cookies } from 'next/headers'

// 匿名訪客 ID：用來把故事歸屬到「這個瀏覽器」，不需要登入
const VISITOR_COOKIE = 'bs_vid'
const ONE_YEAR = 60 * 60 * 24 * 365
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * 讀取目前訪客的 ID；沒有（或格式不對）時回傳 null。
 */
export async function getVisitorId(): Promise<string | null> {
  const value = (await cookies()).get(VISITOR_COOKIE)?.value
  return value && UUID_PATTERN.test(value) ? value : null
}

/**
 * 讀取訪客 ID，沒有就建立一個並寫入 cookie。
 * 只能在 Route Handler 或 Server Function 中呼叫（需要設定 Set-Cookie）。
 */
export async function getOrCreateVisitorId(): Promise<string> {
  const existing = await getVisitorId()
  if (existing) return existing

  const id = crypto.randomUUID()
  ;(await cookies()).set(VISITOR_COOKIE, id, {
    // 前端 JS 讀不到，避免被 XSS 竊取
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ONE_YEAR,
  })
  return id
}
