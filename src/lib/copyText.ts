/** Copies the textarea content. On failure the text is left selected for a manual copy. */
export async function copyText(el: HTMLTextAreaElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(el.value)
    return true
  } catch {
    // Clipboard API missing (insecure context, in-app browsers) or refused.
    el.focus()
    el.select()
    return document.execCommand('copy')
  }
}
