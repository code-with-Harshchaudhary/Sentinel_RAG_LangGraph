import { useSettingsStore } from '@/stores/settings'
import { useGraphStore } from '@/stores/graph'
import { useTranslation } from 'react-i18next'

/**
 * Component that displays current values of important graph settings
 * Positioned to the right of the toolbar at the bottom-left corner
 */
const SettingsDisplay = () => {
  const { t } = useTranslation()
  const graphQueryMaxDepth = useSettingsStore.use.graphQueryMaxDepth()
  // Live counts of the rendered graph (reactive: updated on build/expand/prune).
  // Reading sigmaGraph.order/.size directly would not re-render, since
  // expand/prune mutate the graph in place.
  const graphNodeCount = useGraphStore.use.graphNodeCount()
  const graphEdgeCount = useGraphStore.use.graphEdgeCount()

  return (
    <div className="sentinel-graph-chrome bg-card text-muted-foreground flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-md border px-3 py-2 text-xs shadow-sm tabular-nums">
      <div>{t('graphPanel.sideBar.settings.depthLabel', { defaultValue: 'Depth' })} <span className="font-semibold text-foreground">{graphQueryMaxDepth}</span></div>
      <div className="border-l pl-3">{t('graphPanel.sideBar.settings.nodesLabel', { defaultValue: 'Nodes' })} <span className="font-semibold text-foreground">{graphNodeCount.toLocaleString()}</span></div>
      <div className="border-l pl-3">{t('graphPanel.sideBar.settings.edgesLabel', { defaultValue: 'Edges' })} <span className="font-semibold text-foreground">{graphEdgeCount.toLocaleString()}</span></div>
    </div>
  )
}

export default SettingsDisplay
