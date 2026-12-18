// Ecran plein (chargement ou erreur) a la place du chat
export default function EcranPlein({ children }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#f6f1e7] p-6">
      {children}
    </div>
  )
}