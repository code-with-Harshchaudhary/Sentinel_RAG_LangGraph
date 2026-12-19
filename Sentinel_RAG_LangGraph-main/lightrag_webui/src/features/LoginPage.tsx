import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/state'
import { useSettingsStore } from '@/stores/settings'
import { loginToServer, loginWithApiKey, getAuthStatus } from '@/api/lightrag'
import { toast } from 'sonner'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import AppSettings from '@/components/AppSettings'

const LoginPage = () => {
  const navigate = useNavigate()
  const { login, isAuthenticated } = useAuthStore()
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [apiKeyMode, setApiKeyMode] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [authError, setAuthError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const checkAuthConfig = async () => {
      setCheckingAuth(true)
      setAuthError(false)
      try {
        if (isAuthenticated) {
          navigate('/')
          return
        }
        const status = await getAuthStatus(false, controller.signal)
        if (controller.signal.aborted) return
        if (!status.auth_configured && status.api_key_configured) {
          setApiKeyMode(true)
          setApiKey(useSettingsStore.getState().apiKey || '')
          return
        }
        setApiKeyMode(false)
        if (!status.auth_configured && status.authenticated && status.access_token) {
          sessionStorage.setItem('VERSION_CHECKED_FROM_LOGIN', 'true')
          login(status.access_token, true, status.core_version, status.api_version,
            status.webui_title || null, status.webui_description || null)
          navigate('/')
        }
      } catch {
        if (!controller.signal.aborted) setAuthError(true)
      } finally {
        if (!controller.signal.aborted) setCheckingAuth(false)
      }
    }
    void checkAuthConfig()
    return () => controller.abort()
  }, [isAuthenticated, login, navigate, retryCount])

  if (checkingAuth || authError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-[480px] p-6 space-y-4 text-center">
          <h1 className="text-xl font-semibold">Sentinel RAG Ops</h1>
          <p role="status" className="text-muted-foreground text-sm">
            {checkingAuth ? t('login.connecting') : t('login.connectionError')}
          </p>
          {authError && <Button onClick={() => setRetryCount(n => n + 1)}>{t('login.retry')}</Button>}
        </Card>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (apiKeyMode) {
      if (!apiKey.trim()) {
        toast.error(t('login.errorEmptyApiKey'))
        return
      }

      try {
        setLoading(true)
        const response = await loginWithApiKey(apiKey.trim())
        useSettingsStore.getState().setApiKey(apiKey.trim())
        login(
          response.access_token!,
          true,
          response.core_version,
          response.api_version,
          response.webui_title || null,
          response.webui_description || null
        )
        sessionStorage.setItem('VERSION_CHECKED_FROM_LOGIN', 'true')
        toast.success(t('login.successMessage'))
        navigate('/')
      } catch (error) {
        const invalidKey = error instanceof Error && error.message === 'Invalid API key'
        if (invalidKey) useSettingsStore.getState().setApiKey(null)
        useAuthStore.getState().logout()
        toast.error(t(invalidKey ? 'login.errorInvalidApiKey' : 'login.connectionError'))
      } finally {
        setLoading(false)
      }
      return
    }

    if (!username || !password) {
      toast.error(t('login.errorEmptyFields'))
      return
    }

    try {
      setLoading(true)
      const response = await loginToServer(username, password)

      // Get previous username from localStorage
      const previousUsername = localStorage.getItem('LIGHTRAG-PREVIOUS-USER')

      // Check if it's the same user logging in again
      const isSameUser = previousUsername === username

      // If it's not the same user, clear chat history
      if (isSameUser) {
        console.log('Same user logging in, preserving chat history')
      } else {
        console.log('Different user logging in, clearing chat history')
        // Directly clear chat history instead of setting a flag
        useSettingsStore.getState().setRetrievalHistory([])
      }

      // Update previous username
      localStorage.setItem('LIGHTRAG-PREVIOUS-USER', username)

      // Check authentication mode
      const isGuestMode = response.auth_mode === 'disabled'
      login(response.access_token, isGuestMode, response.core_version, response.api_version, response.webui_title || null, response.webui_description || null)

      // Set session flag for version check
      if (response.core_version || response.api_version) {
        sessionStorage.setItem('VERSION_CHECKED_FROM_LOGIN', 'true');
      }

      if (isGuestMode) {
        // Show authentication disabled notification
        toast.info(response.message || t('login.authDisabled', 'Authentication is disabled. Using guest access.'))
      } else {
        toast.success(t('login.successMessage'))
      }

      // Navigate to home page after successful login
      navigate('/')
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined
      toast.error(t(status === 401 ? 'login.errorInvalidCredentials' :
        status === 429 ? 'login.rateLimited' : 'login.connectionError'))

      // Clear any existing auth state
      useAuthStore.getState().logout()
      // Clear local storage
      localStorage.removeItem('LIGHTRAG-API-TOKEN')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-gray-900 dark:to-gray-800">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <AppSettings className="bg-white/30 dark:bg-gray-800/30 backdrop-blur-sm rounded-md" />
      </div>
      <Card className="w-full max-w-[480px] shadow-lg mx-4">
        <CardHeader className="flex items-center justify-center space-y-2 pb-8 pt-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center gap-3">
              <img src="logo.svg" alt="Sentinel RAG Ops logo" className="h-14 w-14" />
            </div>
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">Sentinel RAG Ops</h1>
              <p className="text-muted-foreground text-sm">
                {apiKeyMode ? t('login.apiKeyDescription') : t('login.description')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {apiKeyMode ? (
              <div className="space-y-2">
                <label htmlFor="api-key-input" className="text-sm font-medium">
                  {t('login.apiKey')}
                </label>
                <Input
                  id="api-key-input"
                  type="password"
                  placeholder={t('login.apiKeyPlaceholder')}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  autoComplete="off"
                  required
                  autoFocus
                  className="h-11 w-full"
                />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <label htmlFor="username-input" className="text-sm font-medium w-16 shrink-0">
                    {t('login.username')}
                  </label>
                  <Input
                    id="username-input"
                    placeholder={t('login.usernamePlaceholder')}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-11 flex-1"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <label htmlFor="password-input" className="text-sm font-medium w-16 shrink-0">
                    {t('login.password')}
                  </label>
                  <Input
                    id="password-input"
                    type="password"
                    placeholder={t('login.passwordPlaceholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 flex-1"
                  />
                </div>
              </>
            )}
            <Button
              type="submit"
              className="w-full h-11 text-base font-medium mt-2"
              disabled={loading}
            >
              {loading ? t('login.loggingIn') : t('login.loginButton')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default LoginPage
