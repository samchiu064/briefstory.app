// 精煉產生的故事，rawInput 以這個前綴記錄使用者補充的內容
export const REFINED_PREFIX = '[Refined] '

export function parseRawInput(rawInput: string) {
  return rawInput.startsWith(REFINED_PREFIX)
    ? { refined: true, text: rawInput.slice(REFINED_PREFIX.length) }
    : { refined: false, text: rawInput }
}
