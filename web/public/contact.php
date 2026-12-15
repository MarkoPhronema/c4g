<?php
// Receives the audit form (web/src/components/sections/AuditForm.astro) and emails it.
// Lives in web/public/ so the Astro build copies it to the site root as /contact.php.

// ---- Settings: edit these two lines ----
const MAIL_TO   = 'CHANGE_ME@example.com';   // where enquiries arrive
const MAIL_FROM = 'noreply@clicks4grow.com';  // must be an address on this domain (SPF/DKIM)
// ----------------------------------------

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $body): void {
  http_response_code($status);
  echo json_encode($body);
  exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  respond(405, ['ok' => false, 'error' => 'method']);
}

// Refuse to run until the recipient is set, so enquiries are never silently lost.
if (str_contains(MAIL_TO, 'CHANGE_ME')) {
  respond(500, ['ok' => false, 'error' => 'not_configured']);
}

// Only accept posts from this site.
$host = $_SERVER['HTTP_HOST'] ?? '';
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST);
if ($origin !== null && $origin !== false && strcasecmp($origin, preg_replace('/:\d+$/', '', $host)) !== 0) {
  respond(403, ['ok' => false, 'error' => 'origin']);
}

// Honeypot: real visitors never fill this hidden field. Pretend success to bots.
if (trim((string)($_POST['company'] ?? '')) !== '') {
  respond(200, ['ok' => true]);
}

// Basic rate limit: one submission per IP every 30 seconds.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$stamp = sys_get_temp_dir() . '/c4g_form_' . md5($ip);
if (is_file($stamp) && time() - (int)filemtime($stamp) < 30) {
  respond(429, ['ok' => false, 'error' => 'rate']);
}

// Clean a field: trim, strip control characters (blocks header injection), cap length.
function field(string $key, int $max = 200): string {
  $v = (string)($_POST[$key] ?? '');
  $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
  return mb_substr(trim($v), 0, $max);
}

$name     = field('name', 100);
$email    = field('email', 150);
$website  = field('website', 200);
$adSpend  = field('adSpend', 60);
$phone    = field('phone', 40);
$ctaSrc   = field('ctaSource', 100);

if ($name === '' || $website === '' || $adSpend === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  respond(422, ['ok' => false, 'error' => 'invalid']);
}
// Names and emails never need line breaks; reject them outright.
if (preg_match('/[\r\n]/', $name . $email)) {
  respond(422, ['ok' => false, 'error' => 'invalid']);
}

$subject = 'New audit request from ' . $name;
$body = "New request from the Click4Grow website\n\n"
  . "Name: $name\n"
  . "Email: $email\n"
  . "Website: $website\n"
  . "Monthly ad spend: $adSpend\n"
  . 'Phone: ' . ($phone !== '' ? $phone : '-') . "\n"
  . 'Button clicked: ' . ($ctaSrc !== '' ? $ctaSrc : '-') . "\n"
  . "Page: " . ($_SERVER['HTTP_REFERER'] ?? '-') . "\n"
  . "Sent: " . date('Y-m-d H:i:s T') . "\n";

$headers = [
  'From' => 'Click4Grow website <' . MAIL_FROM . '>',
  'Reply-To' => $name === '' ? $email : '"' . str_replace('"', '', $name) . '" <' . $email . '>',
  'MIME-Version' => '1.0',
  'Content-Type' => 'text/plain; charset=UTF-8',
];

$sent = mail(MAIL_TO, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers, '-f' . MAIL_FROM);

if (!$sent) {
  respond(500, ['ok' => false, 'error' => 'send_failed']);
}

touch($stamp);
respond(200, ['ok' => true]);
