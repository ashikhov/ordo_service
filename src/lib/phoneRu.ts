/**
 * Один ввод телефона → E.164 для `href="tel:"` и красивый вид для подвала.
 * Поддержка: 10 цифр, 11 с ведущей 7 или 8, с любыми разделителями.
 */
export function parseRussianPhone(input: string): { e164: string; display: string } | null {
  const d = input.replace(/\D/g, "");
  let ten: string;
  if (d.length === 11 && (d[0] === "7" || d[0] === "8")) {
    ten = d.slice(1);
  } else if (d.length === 10) {
    ten = d;
  } else {
    return null;
  }
  if (ten.length !== 10) return null;

  const e164 = `+7${ten}`;
  const display = `+7 (${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6, 8)}-${ten.slice(8, 10)}`;
  return { e164, display };
}
