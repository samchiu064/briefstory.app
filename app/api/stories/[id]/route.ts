import { NextResponse } from 'next/server'
import { z } from 'zod'
import { deleteStoryForUser } from '@/lib/dal/stories'
import { getVisitorId } from '@/lib/visitor'

// 刪除目前訪客自己的一筆故事
export async function DELETE(
  _req: Request,
  { params }: RouteContext<'/api/stories/[id]'>,
) {
  const { id } = await params
  // 不合法的 UUID 直接回 404，避免資料庫型別錯誤
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Story not found' }, { status: 404 })
  }

  // 與 GET 一致，cookie 在 try 之外讀取
  const visitorId = await getVisitorId()

  try {
    const deleted = visitorId ? await deleteStoryForUser(id, visitorId) : false

    // 不存在或不屬於這位訪客都回 404，不透露故事是否存在
    if (!deleted) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting story:', error)
    return NextResponse.json(
      { error: 'Failed to delete story' },
      { status: 500 },
    )
  }
}
