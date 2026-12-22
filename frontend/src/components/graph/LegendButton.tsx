import { useCallback } from 'react'
import { BookOpenIcon } from 'lucide-react'
import Button from '@/components/ui/Button'
import { controlButtonVariant } from '@/lib/constants'
import { useSettingsStore } from '@/stores/settings'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

/**
 * Component that toggles legend visibility.
 */
const LegendButton = () => {
  const { t } = useTranslation()
  const showLegend = useSettingsStore.use.showLegend()
  const setShowLegend = useSettingsStore.use.setShowLegend()

  const toggleLegend = useCallback(() => {
    setShowLegend(!showLegend)
  }, [showLegend, setShowLegend])

  return (
    <Button
      variant={controlButtonVariant}
      onClick={toggleLegend}
      tooltip={t('graphPanel.sideBar.legendControl.toggleLegend')}
      aria-label={t('graphPanel.sideBar.legendControl.toggleLegend')}
      aria-pressed={showLegend}
      side="top"
      className={cn('size-9', showLegend && 'bg-accent text-accent-foreground ring-1 ring-inset ring-border')}
      size="icon"
    >
      <BookOpenIcon />
    </Button>
  )
}

export default LegendButton
