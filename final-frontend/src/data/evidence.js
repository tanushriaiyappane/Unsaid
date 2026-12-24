// These are real evidence photos your own detection pipeline already
// captured (pulled from an actual /bus-history response), reused here so
// simulated high-risk rows point at genuine footage instead of a blank
// state or a stock photo standing in as fake "proof."

export const EVIDENCE_IMAGES = [
  "https://akkprfjzdufulzvziwtw.supabase.co/storage/v1/object/public/violations/27a28c01-2ae2-4a7a-b482-a79cc739f1b6_1788783469.jpg",
  "https://akkprfjzdufulzvziwtw.supabase.co/storage/v1/object/public/violations/27a28c01-2ae2-4a7a-b482-a79cc739f1b6_1788783466.jpg",
  "https://akkprfjzdufulzvziwtw.supabase.co/storage/v1/object/public/violations/27a28c01-2ae2-4a7a-b482-a79cc739f1b6_1788783462.jpg",
  "https://akkprfjzdufulzvziwtw.supabase.co/storage/v1/object/public/violations/27a28c01-2ae2-4a7a-b482-a79cc739f1b6_1788783452.jpg",
  "https://akkprfjzdufulzvziwtw.supabase.co/storage/v1/object/public/violations/27a28c01-2ae2-4a7a-b482-a79cc739f1b6_1788783447.jpg",
];

export function pickEvidence() {
  return EVIDENCE_IMAGES[Math.floor(Math.random() * EVIDENCE_IMAGES.length)];
}
