export function validateOrder({ name, phone, wilaya, color, size }) {
  if (!name?.trim())               return "يرجى إدخال الاسم واللقب"
  if (!phone?.trim())              return "يرجى إدخال رقم الهاتف"
  if (!/^0[5-7]\d{8}$/.test(phone.trim())) return "رقم الهاتف غير صحيح (مثال: 0551234567)"
  if (!wilaya)                     return "يرجى اختيار الولاية"
  if (!color)                      return "يرجى اختيار اللون"
  if (!size)                       return "يرجى اختيار المقاس"
  return null
}
