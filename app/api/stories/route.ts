import { NextResponse } from 'next/server'
import { getStoriesByUserId, toPublicStory } from '@/lib/dal/stories'
import { getVisitorId } from '@/lib/visitor'

// 取得目前訪客自己的故事紀錄
export async function GET() {
  // 在 try 之外讀取 cookie：讀 cookie 會讓 Next.js 把這個路由標記為動態，
  // build 時這個訊號是以 rejection 傳遞的，不能被下面的 catch 攔截
  const visitorId = await getVisitorId()
  // 還沒產生過故事的訪客沒有 ID，直接回傳空清單
  if (!visitorId) return NextResponse.json({ success: true, data: [] })

  try {
    const stories = await getStoriesByUserId(visitorId)
    return NextResponse.json({
      success: true,
      data: stories.map(toPublicStory),
    })
  } catch (error) {
    console.error('Error loading story history:', error)
    return NextResponse.json(
      { error: 'Failed to load history' },
      { status: 500 },
    )
  }
}
