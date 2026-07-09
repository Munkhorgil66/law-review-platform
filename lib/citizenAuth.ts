/**
 * Иргэд регистрийн дугаар + нууц үгээр нэвтэрдэг ч Supabase Auth
 * и-мэйл шаарддаг тул регистрийн дугаараас синтетик и-мэйл vvсгэнэ.
 * Энэ и-мэйл хэрэглэгчид хэзээ ч харагдахгvй.
 */
export function normalizeRegisterNumber(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function registerNumberToEmail(registerNumber: string): string {
  return `${normalizeRegisterNumber(registerNumber)}@citizen.local`;
}
