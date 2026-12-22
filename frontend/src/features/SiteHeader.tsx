import Button from '@/components/ui/Button'
import { SiteInfo, backendBaseUrl, webuiPrefix } from '@/lib/constants'
import AppSettings from '@/components/AppSettings'
import ThemeToggle from '@/components/ThemeToggle'
import { useLayoutEffect, useRef, type PointerEvent } from 'react'
import StatusIndicator from '@/components/status/StatusIndicator'
import { TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore, useBackendState } from '@/stores/state'
import { useTranslation } from 'react-i18next'
import { navigationService } from '@/services/navigation'
import { ShieldCheckIcon, LogOutIcon, BookOpenIcon, FileTextIcon, NetworkIcon, SearchIcon } from 'lucide-react'

export default function SiteHeader() {
  const { t } = useTranslation()
  const { isGuestMode, coreVersion, apiVersion, username, webuiTitle, webuiDescription } = useAuthStore()
  const theme = useSettingsStore.use.theme()
  const currentTab = useSettingsStore.use.currentTab()
  const trackRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const measure = () => {
      const active = track.querySelector<HTMLElement>('[data-state="active"]')
      if (!active) return
      track.style.setProperty('--pill-left', `${active.offsetLeft}px`)
      track.style.setProperty('--pill-width', `${active.offsetWidth}px`)
      track.style.setProperty('--pill-top', `${active.offsetTop}px`)
      track.style.setProperty('--pill-height', `${active.offsetHeight}px`)
      track.dataset.pillReady = 'true'
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    Array.from(track.querySelectorAll('button')).forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [currentTab])
  const enableHealthCheck = useSettingsStore.use.enableHealthCheck()
  const apiDocsCapability = useBackendState.use.apiDocsCapability()
  const apiDocsUrl = `${backendBaseUrl}/docs?theme=${theme === 'system' ? 'auto' : theme}`
  const versionDisplay = coreVersion && apiVersion ? `${coreVersion}/${apiVersion}` : null
  const magneticMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const button = (event.target as HTMLElement).closest<HTMLElement>('button, a')
    if (!button || button.matches(':disabled')) return
    const rect = button.getBoundingClientRect()
    button.style.setProperty('--mag-x', `${(event.clientX - rect.left - rect.width / 2) * 0.24}px`)
    button.style.setProperty('--mag-y', `${(event.clientY - rect.top - rect.height / 2) * 0.30}px`)
  }
  const magneticLeave = (event: PointerEvent<HTMLDivElement>) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('button, a')
    if (!button || (event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) return
    button.style.removeProperty('--mag-x')
    button.style.removeProperty('--mag-y')
  }
  const entries = [
    { value: 'documents', label: t('header.documents'), icon: FileTextIcon },
    { value: 'retrieval', label: t('header.retrieval'), icon: SearchIcon },
    { value: 'knowledge-graph', label: t('header.knowledgeGraph'), icon: NetworkIcon },
  ] as const
  return (<>
    <header className="sentinel-sidebar" aria-label="Workspace navigation">
      <a href={webuiPrefix} className="sentinel-brand" title={webuiDescription || SiteInfo.name}>
        <span className="sentinel-brand-mark"><ShieldCheckIcon aria-hidden="true" /></span>
        <div className="sentinel-brand-copy"><strong>{SiteInfo.name}</strong><small>{webuiTitle && webuiTitle !== SiteInfo.name ? webuiTitle : 'Knowledge workspace'}</small></div>
      </a>
      <nav className="sentinel-sidebar-nav" aria-label="Workspace">
        <TabsList ref={trackRef} className="sentinel-nav-list sentinel-elastic-tabs">
          {entries.map(({value, label, icon: Icon}) => (
            <TabsTrigger key={value} value={value} className="sentinel-nav-link" title={label}>
              <Icon aria-hidden="true" /><span>{label}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </nav>
      <div className="sentinel-sidebar-footer">
        {enableHealthCheck && <StatusIndicator className="sentinel-connection" />}
        <div className="sentinel-account">
          <div className="sentinel-account-avatar">{isGuestMode ? 'G' : (username || 'U').slice(0,1).toUpperCase()}</div>
          <div className="sentinel-account-copy"><strong>{isGuestMode ? t('login.guestMode', 'Guest Mode') : username}</strong>{versionDisplay && <small title={apiVersion?.endsWith('??') ? t('header.frontendNeedsRebuild') : versionDisplay}>v{versionDisplay}</small>}</div>
        </div>
        <div className="sentinel-sidebar-actions sentinel-magnetic-controls" onPointerMove={magneticMove} onPointerOut={magneticLeave}>
          <ThemeToggle />
          <AppSettings />
          {apiDocsCapability === 'available' && <a className="sentinel-api-link" href={apiDocsUrl} target="_blank" rel="noopener noreferrer" aria-label={t('header.apiDocs')} title={t('header.apiDocs')}><BookOpenIcon /></a>}
          {!isGuestMode && <Button variant="ghost" size="icon" tooltip={t('header.logout')} onClick={() => navigationService.navigateToLogin()}><LogOutIcon /></Button>}
        </div>
      </div>
    </header>
    <nav className="sentinel-quick-dock" data-workspace={currentTab} aria-label="Quick navigation" aria-hidden={currentTab === 'knowledge-graph'}>
      {entries.map(({value, label, icon: Icon}) => (
        <button type="button" key={value} title={label} aria-label={label} aria-current={currentTab === value ? 'page' : undefined} tabIndex={currentTab === 'knowledge-graph' ? -1 : 0} onClick={() => useSettingsStore.getState().setCurrentTab(value)}>
          <Icon aria-hidden="true" />
        </button>
      ))}
    </nav>
  </>)
}
