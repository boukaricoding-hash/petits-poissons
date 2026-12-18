import imageCompression from 'browser-image-compression'

// Reduit une photo sur le telephone AVANT l'envoi (economie de stockage et de donnees).
// Sortie en JPEG : Safari sur iPhone ne sait pas fabriquer du WebP.
// Le traitement se fait sans "web worker" pour ne rien charger depuis internet.
export async function compresserImage(fichier, { tailleMaxMo = 0.2, dimensionMax = 1200 } = {}) {
  if (!fichier.type.startsWith('image/')) {
    throw new Error('Ce fichier n’est pas une image.')
  }
  return imageCompression(fichier, {
    maxSizeMB: tailleMaxMo,
    maxWidthOrHeight: dimensionMax,
    useWebWorker: false,
    fileType: 'image/jpeg',
    initialQuality: 0.8,
  })
}