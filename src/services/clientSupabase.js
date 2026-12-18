import { createClient } from '@supabase/supabase-js'

// Les valeurs viennent du fichier .env.local (et de Netlify ou Vercel en ligne).
// On n'utilise QUE la cle publique : jamais la cle service_role.
const adresseProjet = import.meta.env.VITE_SUPABASE_URL
const clePublique = import.meta.env.VITE_SUPABASE_CLE_PUBLIQUE

if (!adresseProjet || !clePublique) {
  throw new Error(
    "Configuration manquante : verifie VITE_SUPABASE_URL et VITE_SUPABASE_CLE_PUBLIQUE dans .env.local"
  )
}

export const clientSupabase = createClient(adresseProjet, clePublique)