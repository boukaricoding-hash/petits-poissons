import { clientSupabase } from './clientSupabase'

const MESSAGE_GENERAL = 'Enregistrement impossible. Vérifiez votre connexion et réessayez.'

// Liste de TOUS les produits (brouillons et archives compris), pour le vendeur
export async function chargerProduitsVendeur() {
  const { data, error } = await clientSupabase
    .from('produits')
    .select(`
      id, nom, statut, vedette, nouveau, prioritaire, en_promotion, cree_le,
      variantes ( id, nom, prix_vente, stock, actif, ordre ),
      medias_produit ( type, url, miniature_url, principale, ordre )
    `)
    .order('cree_le', { ascending: false })
    .limit(500)
  if (error) {
    console.error('Liste des produits impossible :', error.message)
    throw new Error('Impossible de charger les produits.')
  }
  return data
}

// Un produit avec tout ce qu'il faut pour le modifier (y compris le prix d'achat)
export async function chargerProduitPourEdition(id) {
  const { data, error } = await clientSupabase
    .from('produits')
    .select(`
      *,
      variantes ( *, paliers_prix ( * ), couts_variantes ( prix_achat ) ),
      attributs_produit ( id, nom, valeur ),
      etiquettes_produit ( etiquette_id, debut, fin ),
      collections_produits ( collection_id )
    `)
    .eq('id', id)
    .maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    console.error('Produit impossible a charger :', error.message)
    throw new Error('Impossible de charger ce produit.')
  }
  return data
}

// Rayons, etiquettes et collections proposes dans le formulaire
export async function chargerOptionsFormulaire() {
  const [categories, etiquettes, collections] = await Promise.all([
    clientSupabase
      .from('categories')
      .select('id, nom, categorie_parente_id')
      .order('ordre', { ascending: true })
      .order('nom', { ascending: true }),
    clientSupabase
      .from('etiquettes')
      .select('id, nom, couleur')
      .eq('actif', true)
      .order('ordre', { ascending: true })
      .order('nom', { ascending: true }),
    clientSupabase
      .from('collections')
      .select('id, nom')
      .order('ordre', { ascending: true })
      .order('nom', { ascending: true }),
  ])
  const erreur = categories.error || etiquettes.error || collections.error
  if (erreur) {
    console.error('Options du formulaire impossibles :', erreur.message)
    throw new Error('Impossible de charger les catégories, étiquettes et collections.')
  }
  return {
    categories: categories.data,
    etiquettes: etiquettes.data,
    collections: collections.data,
  }
}

// Cree ou modifie un produit complet en une seule operation (fonction SQL 009)
export async function enregistrerProduit(donnees) {
  const { data, error } = await clientSupabase.rpc('enregistrer_produit', { p_donnees: donnees })
  if (error) {
    // P0001 = message ecrit par nous dans la fonction : deja en francais
    if (error.code === 'P0001') throw new Error(error.message)
    console.error('Enregistrement du produit impossible :', error.message)
    throw new Error(MESSAGE_GENERAL)
  }
  return data
}