import { useState } from 'react'
import { History, Loader2, Trash2 } from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { categoryKey } from '@/lib/categories'
import { parseRawInput } from '@/lib/story-input'
import type { PublicStory } from '@/types/story'

type Status = 'loading' | 'error' | 'ready'

interface Props {
  // 選擇一筆紀錄：把它的輸入與輸出載回產生器
  onSelect: (story: PublicStory) => void
  // 刪除一筆紀錄後通知父元件（若正在顯示該故事可一併清掉）
  onDeleted: (id: string) => void
}

export function HistoryDialog({ onSelect, onDeleted }: Props) {
  const t = useTranslations()
  const format = useFormatter()

  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<Status>('loading')
  const [stories, setStories] = useState<PublicStory[]>([])
  // 第一次按刪除只是進入確認狀態，避免誤刪
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const load = async () => {
    setStatus('loading')
    try {
      const res = await fetch('/api/stories', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      const json = await res.json()
      setStories(json.data)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }

  // 每次打開都重新載入，才會包含剛產生或精煉的故事
  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    setConfirmingId(null)
    setDeleteError(null)
    if (next) load()
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    setDeleteError(null)
    try {
      const res = await fetch(`/api/stories/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setStories((prev) => prev.filter((s) => s.id !== id))
      onDeleted(id)
    } catch {
      setDeleteError(t('History.deleteError'))
    } finally {
      setDeletingId(null)
      setConfirmingId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        <History />
        {t('History.open')}
      </DialogTrigger>

      <DialogContent className="flex max-h-[85svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b px-6 pt-6 pb-4 pr-12">
          <DialogTitle className="text-lg font-semibold">
            {t('History.title')}
          </DialogTitle>
          <DialogDescription>{t('History.description')}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
          {status === 'loading' && (
            <p className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              {t('History.loading')}
            </p>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-3 py-12 text-sm text-muted-foreground">
              <p>{t('History.error')}</p>
              <Button variant="outline" size="sm" onClick={load}>
                {t('History.retry')}
              </Button>
            </div>
          )}

          {status === 'ready' && stories.length === 0 && (
            <p className="py-12 text-center text-sm text-muted-foreground">
              {t('History.empty')}
            </p>
          )}

          {status === 'ready' && stories.length > 0 && (
            <>
              {deleteError && (
                <p
                  role="alert"
                  className="mb-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  {deleteError}
                </p>
              )}
              <ul className="space-y-2">
                {stories.map((story) => {
                  const input = parseRawInput(story.rawInput)
                  const confirming = confirmingId === story.id
                  const deleting = deletingId === story.id

                  return (
                    <li
                      key={story.id}
                      className="flex items-start gap-2 rounded-lg border p-1 transition-colors hover:bg-muted/40"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(story)
                          setOpen(false)
                        }}
                        aria-label={t('History.openLabel', {
                          title: story.title,
                        })}
                        className="min-w-0 flex-1 rounded-md p-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          <Badge variant="outline">
                            {t(`Categories.${categoryKey(story.category)}`)}
                          </Badge>
                          {input.refined && (
                            <Badge variant="secondary">
                              {t('History.refined')}
                            </Badge>
                          )}
                          <time dateTime={String(story.createdAt)}>
                            {format.dateTime(new Date(story.createdAt), {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                              // 用瀏覽器的時區顯示
                              timeZone:
                                Intl.DateTimeFormat().resolvedOptions()
                                  .timeZone,
                            })}
                          </time>
                        </div>
                        <p className="mt-1.5 font-medium">{story.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                          {input.text}
                        </p>
                      </button>

                      <div className="flex shrink-0 items-center gap-1 p-1">
                        {confirming ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmingId(null)}
                              disabled={deleting}
                            >
                              {t('History.cancel')}
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(story.id)}
                              disabled={deleting}
                            >
                              {deleting && <Loader2 className="animate-spin" />}
                              {t('History.confirmDelete')}
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setConfirmingId(story.id)}
                            aria-label={t('History.deleteLabel', {
                              title: story.title,
                            })}
                            title={t('History.deleteLabel', {
                              title: story.title,
                            })}
                          >
                            <Trash2 />
                          </Button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
