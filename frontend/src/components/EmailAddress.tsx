/** An address too long for its line is cut before the @, rather than in the middle of a word. */
export default function EmailAddress({ value }: { value: string }) {
  const at = value.lastIndexOf("@")
  return (
    <span className="wrap-anywhere">
      {value.slice(0, at)}
      <wbr />
      {value.slice(at)}
    </span>
  )
}
