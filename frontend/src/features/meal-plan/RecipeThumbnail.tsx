type Props = { url?: string; size: string }

export default function RecipeThumbnail({ url, size }: Props) {
  return url ? (
    <img
      src={url}
      alt=""
      draggable={false}
      loading="lazy"
      className={`${size} shrink-0 object-cover rounded-lg`}
    />
  ) : (
    <span className={`${size} shrink-0 rounded-lg bg-warm-100`} />
  )
}
