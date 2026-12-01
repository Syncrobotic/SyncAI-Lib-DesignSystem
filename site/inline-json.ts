/** JSON safe inside an inline <script>: `<` and the JS line separators U+2028/2029 escaped, so no value can close the element. */
export const inlineJson = (value: unknown) =>
  JSON.stringify(value).replace(/[<\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`)
