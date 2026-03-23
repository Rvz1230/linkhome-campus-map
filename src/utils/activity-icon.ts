import type { FeedTone } from '@/types/domain'
import type { LucideIconName } from '@/types/icon'

export function resolveActivityIconName(title: string, tags: string[] = []): LucideIconName {
  const text = `${title} ${tags.join(' ')}`.toLowerCase()

  if (text.includes('跑') || text.includes('运动') || text.includes('骑行') || text.includes('健身')) {
    return 'Dumbbell'
  }

  if (text.includes('摄影') || text.includes('拍照') || text.includes('相机') || text.includes('照片')) {
    return 'Camera'
  }

  if (text.includes('美食') || text.includes('咖啡') || text.includes('烹饪') || text.includes('吃饭')) {
    return 'UtensilsCrossed'
  }

  if (text.includes('文化') || text.includes('文艺') || text.includes('艺术') || text.includes('绘画') || text.includes('手作')) {
    return 'Palette'
  }

  if (text.includes('亲子') || text.includes('儿童') || text.includes('家庭')) {
    return 'Baby'
  }

  if (text.includes('书') || text.includes('阅读') || text.includes('学习') || text.includes('工作坊')) {
    return 'BookOpenText'
  }

  if (text.includes('地图') || text.includes('定位') || text.includes('附近')) {
    return 'MapPin'
  }

  if (text.includes('报名') || text.includes('票') || text.includes('入场')) {
    return 'Ticket'
  }

  return 'Music2'
}

export function resolveToneIconName(tone: FeedTone): LucideIconName {
  if (tone === 'warm') {
    return 'Music2'
  }

  if (tone === 'forest') {
    return 'Dumbbell'
  }

  return 'BookOpenText'
}
