import imageCompression from 'browser-image-compression'

// Formats qui peuvent avoir un fond transparent : on les garde en PNG
const FORMATS_TRANSPARENTS = ['image/png', 'image/webp', 'image/gif']

// Reduit une photo sur le telephone AVANT l'envoi (economie de stockage et de donnees).
// Sortie : PNG si la photo peut etre transparente, sinon JPEG (le JPEG remplace la
// transparence par du noir). Safari sur iPhone ne sait pas fabriquer du WebP.
// Le traitement se fait sans "web worker" pour ne rien charger depuis internet.
export async function compresserImage(fichier, { tailleMaxMo = 0.2, dimensionMax = 1200 } = {}) {
  if (!fichier.type.startsWith('image/')) {
    throw new Error('Ce fichier n’est pas une image.')
  }
  const transparent = FORMATS_TRANSPARENTS.includes(fichier.type)
  return imageCompression(fichier, {
    maxSizeMB: tailleMaxMo,
    maxWidthOrHeight: dimensionMax,
    useWebWorker: false,
    fileType: transparent ? 'image/png' : 'image/jpeg',
    initialQuality: 0.8,
  })
}