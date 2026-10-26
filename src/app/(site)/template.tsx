/** Recréé à chaque navigation : le contenu de la page apparaît en fondu (ease-out). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-up">{children}</div>;
}
