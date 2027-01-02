import type { Level, Section } from '#shared/types/reading'

/** 章への操作。帯、章の一覧、「次に読む」から同じ動きで使う */
export function useSectionActions() {
  const { send, notice } = useReadingMap()
  const openId = useState<number | null>('open-section', () => null)

  function open(section: Section) {
    notice.value = null
    openId.value = section.id
  }

  async function setRead(section: Section, read: boolean) {
    const response = await send(`/api/sections/${section.id}/read`, 'PUT', { read })
    if (response) {
      notice.value = {
        text: read ? `「${section.heading}」を読みました。` : `「${section.heading}」を未読に戻しました。`,
        undo: () => setRead(section, !read),
      }
    }
    return response
  }

  return {
    openId,
    open,
    setRead,
    /** 流す章はその場で切り替え、ほかは選んだり書いたりできるよう開く */
    press: (section: Section) => {
      if (section.level === 'skim') return setRead(section, !section.readAt)
      open(section)
    },
    setLevel: (section: Section, level: Level | null) =>
      send('/api/levels', 'PUT', { ids: [section.id], level }),
  }
}
