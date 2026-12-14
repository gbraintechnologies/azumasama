import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { artistData as defaultArtistData } from '../data/artistData'

const SiteDataContext = createContext({
  data: defaultArtistData,
  loading: false,
  refreshSiteData: async () => {},
  setSiteData: () => {},
})

export function SiteDataProvider({ children }) {
  const [data, setData] = useState(defaultArtistData)
  const [loading, setLoading] = useState(true)

  const refreshSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site', { cache: 'no-store' })
      if (res.ok) {
        const json = await res.json()
        if (json && json.name) {
          setData(json)
        }
      }
    } catch {
      // Gracefully keep default fallback data if API is temporarily unreachable
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSiteData()
  }, [refreshSiteData])

  return (
    <SiteDataContext.Provider
      value={{
        data,
        loading,
        refreshSiteData,
        setSiteData: setData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  )
}

export function useSiteData() {
  return useContext(SiteDataContext)
}
