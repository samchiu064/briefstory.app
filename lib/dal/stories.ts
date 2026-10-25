import { db } from '@/db'
import { stories, type NewStory, type Story } from '@/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import type { PublicStory } from '@/types/story'

export function toPublicStory(story: Story): PublicStory {
  // 刻意取出 userId 並丟棄，其餘欄位回傳給前端
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { userId, ...publicStory } = story
  return publicStory
}

/**
 * 新增一筆 STAR 面試故事
 */
export async function createStory(data: NewStory): Promise<Story> {
  const [newStory] = await db.insert(stories).values(data).returning()

  return newStory
}

/**
 * 根據 ID 取得單一故事
 */
export async function getStoryById(id: string): Promise<Story | undefined> {
  const [story] = await db.select().from(stories).where(eq(stories.id, id))

  return story
}

/**
 * 取得指定使用者的故事 (依建立時間倒序，最多 limit 筆)
 */
export async function getStoriesByUserId(
  userId: string,
  limit = 50,
): Promise<Story[]> {
  return await db
    .select()
    .from(stories)
    .where(eq(stories.userId, userId))
    .orderBy(desc(stories.createdAt))
    .limit(limit)
}

/**
 * 刪除指定使用者的一筆故事；只會刪到屬於該使用者的資料。
 * 回傳是否有刪除。
 */
export async function deleteStoryForUser(
  id: string,
  userId: string,
): Promise<boolean> {
  const deleted = await db
    .delete(stories)
    .where(and(eq(stories.id, id), eq(stories.userId, userId)))
    .returning({ id: stories.id })

  return deleted.length > 0
}
