export function FormattingHelp() {
  return (
    <details className="mt-2 text-sm text-brown-600">
      <summary className="cursor-pointer">Mise en forme du texte</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Laissez une ligne vide entre deux paragraphes.</li>
        <li><code>## Mon titre</code> : un intertitre.</li>
        <li><code>- élément</code> en début de ligne : une liste à puces.</li>
        <li><code>**mot**</code> : mot en gras.</li>
        <li><code>[texte du lien](/contact.htm)</code> : un lien.</li>
      </ul>
    </details>
  );
}
