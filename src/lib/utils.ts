import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
/**
 * Standard copy to clipboard helper
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
}
/**
 * Generates a standardized WhatsApp URL
 */
export function getWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
}
/**
 * Validates receipt file type and size for security
 */
export async function validateReceiptFile(file: File): Promise<{ valid: boolean; error?: string }> {
  const maxSize = 2 * 1024 * 1024; // 2MB
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) return { valid: false, error: "Only JPG, PNG or WEBP slips allowed" };
  if (file.size > maxSize) return { valid: false, error: "File size must be under 2MB" };
  return { valid: true };
}
/**
 * Mock OCR helper to simulate fraud detection checks
 */
export async function simulateReceiptOCR(base64: string, expectedAmount: number): Promise<{ matched: boolean; confidence: number }> {
  // Mock logic: randomly flag 5% of requests as mismatch
  const randomValue = Math.random();
  const matched = randomValue > 0.05;
  return { matched, confidence: matched ? 98 : 12 };
}
/**
 * Standardized credential message generator for bilingual support.
 */
export function getCredentialMessage(params: {
  platform: string;
  gameId: string;
  idPass: string;
  balance: number;
  type: 'NEW' | 'RESET' | 'TOPUP';
  lang: string;
}): string {
  const isEn = params.lang === 'EN';
  const header = params.type === 'NEW'
    ? (isEn ? "Nexus Registration Successful!" : "Pendaftaran Nexus Berjaya!")
    : params.type === 'RESET'
    ? (isEn ? "Credential Reset Successful!" : "Set Semula Kredential Berjaya!")
    : (isEn ? "Top-up Receipt" : "Resit Tambah Nilai");
  return `*${header}*
${isEn ? 'Platform' : 'Platform'}: ${params.platform}
${isEn ? 'Game ID' : 'ID Game'}: ${params.gameId}
${isEn ? 'Password' : 'Kata Laluan'}: ${params.idPass}
${isEn ? 'Balance' : 'Baki'}: ${params.balance.toLocaleString()} CR
${isEn ? '_Verify your credits at the Nexus Retail Portal_' : '_Sahkan kredit anda di Portal Runcit Nexus_'}`;
}
/**
 * Returns a bilingual alert message based on language and alert type.
 */
export function getAlertMessage(lang: string, type: 'Fraud' | 'LowBalance' | 'HighVolume'): string {
  const isEn = lang === 'EN';
  switch (type) {
    case 'Fraud':
      return isEn
        ? "Potential multi-accounting or high-risk transaction detected."
        : "Potensi multi-akaun atau transaksi berisiko tinggi dikesan.";
    case 'LowBalance':
      return isEn
        ? "Customer balance is critically low. Top-up required soon."
        : "Baki pelanggan sangat rendah. Tambah nilai segera.";
    case 'HighVolume':
      return isEn
        ? "Unusual high-volume retail activity detected for this ID."
        : "Aktiviti jualan luar biasa dikesan untuk ID ini.";
    default:
      return "";
  }
}