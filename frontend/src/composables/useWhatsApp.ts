/**
 * Enlaces de WhatsApp de un toque (fase 1, sin API de pago).
 * Abre WhatsApp en el teléfono o WhatsApp Web en la laptop con el texto listo.
 */
export function whatsappLink(number: string | null | undefined, text = ''): string | null {
  if (!number) return null
  const query = text ? `?text=${encodeURIComponent(text)}` : ''
  return `https://wa.me/${number}${query}`
}

/** Sustituye {variables} de una plantilla. Las que falten quedan vacías. */
export function fillTemplate(
  template: string,
  vars: Record<string, string | number | undefined>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))
}
