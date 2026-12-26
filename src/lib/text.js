// 1 -> "1 membresía", 3 -> "3 membresías"
export function plural(count, singular, pluralText) {
  return `${count} ${count === 1 ? singular : pluralText}`
}
