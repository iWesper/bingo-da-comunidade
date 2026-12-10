import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/lilita-one'
import '@fontsource/special-elite'
import '@fontsource/cormorant-sc/600.css'
import '@fontsource/homemade-apple'
import './index.css'
import App from './App'
import { TextProvider } from './i18n/TextProvider'
import { SettingsProvider } from './settings/SettingsProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <TextProvider>
        <App />
      </TextProvider>
    </SettingsProvider>
  </StrictMode>,
)
