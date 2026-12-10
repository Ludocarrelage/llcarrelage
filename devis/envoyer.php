<?php
declare(strict_types=1);
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('Méthode non autorisée'); }
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $origin !== 'https://llcarrelage.fr') { http_response_code(403); exit('Origine non autorisée'); }
function formError(int $status, string $message): never {
  http_response_code($status);
  header('Content-Type: text/html; charset=utf-8');
  $safe = htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
  echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Demande de devis | LL Carrelage</title><style>body{font-family:system-ui,sans-serif;background:#f8f6f3;color:#242424;padding:50px 18px}.panel{max-width:560px;margin:auto;background:white;border-radius:16px;padding:32px;box-shadow:0 6px 25px #0001}a,button{color:#a8491b}button{padding:12px 18px;cursor:pointer}</style></head><body><main class="panel"><h1>Votre demande de devis</h1><p>'.$safe.'</p><button type="button" onclick="history.back()">Revenir au formulaire</button><p>Ou appelez-nous au <a href="tel:+33618855886">06 18 85 58 86</a>.</p></main></body></html>';
  exit;
}
if (!empty($_POST['website'])) { formError(400, 'Demande non validée. Veuillez réessayer.'); }
$fields = [];
foreach (['service','ville','projet','nom','email','telephone'] as $key) {
  $value = $_POST[$key] ?? '';
  if (!is_string($value)) { http_response_code(400); exit('Données invalides'); }
  $fields[$key] = trim($value);
}
foreach (['service','ville','nom','telephone'] as $key) {
  if ($fields[$key] === '') { http_response_code(400); exit('Champs obligatoires manquants'); }
}
if (($_POST['consentement'] ?? '') !== 'oui' || ($fields['email'] !== '' && !filter_var($fields['email'], FILTER_VALIDATE_EMAIL))) { http_response_code(400); exit('Coordonnées invalides'); }
if (!in_array($fields['service'], ['Carrelage','Peinture','Placo','Autres'], true)) { http_response_code(400); exit('Choix invalide'); }
foreach (['ville'=>100,'projet'=>3000,'nom'=>120,'email'=>200,'telephone'=>30] as $key=>$max) {
  if (strlen($fields[$key]) > $max * 4) { http_response_code(400); exit('Champ trop long'); }
}
// Valider les coordonnées aussi côté serveur (le JavaScript peut être contourné).
$phone = $fields['telephone'];
$digits = preg_replace('/\\D/', '', $phone);
if (!preg_match('/^[+0-9\\s().-]+$/', $phone) || strlen($digits) < 9 || strlen($digits) > 15) {
  formError(422, 'Le numéro de téléphone semble incorrect. Vérifiez-le puis réessayez.');
}
foreach (['ville', 'nom'] as $requiredText) {
  if (!preg_match('/\\p{L}/u', $fields[$requiredText])) {
    formError(422, 'Merci de renseigner un nom et une commune valides.');
  }
}
// Verrou par adresse IP : limite les envois abusifs et les doublons simultanés.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/llcarrelage_devis_' . hash('sha256', $ip) . '.json';
$rateHandle = @fopen($rateFile, 'c+');
if (!$rateHandle || !flock($rateHandle, LOCK_EX)) {
  formError(503, 'Le formulaire est temporairement indisponible. Merci de réessayer dans quelques instants.');
}
$history = json_decode(stream_get_contents($rateHandle), true);
if (!is_array($history)) $history = [];
$now = time();
$history = array_values(array_filter($history, static fn($entry) => is_array($entry) && isset($entry['time']) && is_int($entry['time']) && $entry['time'] > $now - 600));
if (count($history) >= 8) {
  flock($rateHandle, LOCK_UN);
  fclose($rateHandle);
  formError(429, 'Trop de demandes ont été envoyées récemment. Merci de réessayer dans quelques minutes ou de nous appeler.');
}
$requestHash = hash('sha256', json_encode($fields, JSON_UNESCAPED_UNICODE));
foreach ($history as $entry) {
  if (($entry['hash'] ?? '') === $requestHash && $entry['time'] > $now - 120) {
    flock($rateHandle, LOCK_UN);
    fclose($rateHandle);
    header('Location: /merci-devis/', true, 303);
    exit;
  }
}
// Configuration privée placée au même niveau que public_html (jamais dans GitHub).
$configFile = dirname(__DIR__, 2) . '/private_config/resend.php';
$key = getenv('RESEND_API_KEY');
if (!$key && is_file($configFile) && is_readable($configFile)) {
  $config = require $configFile;
  if (is_array($config) && isset($config['api_key']) && is_string($config['api_key'])) {
    $key = $config['api_key'];
  }
}
if (!$key) { flock($rateHandle, LOCK_UN); fclose($rateHandle); formError(503, 'L’envoi est momentanément indisponible. Merci de réessayer ou de nous appeler.'); }
$lines = ["Nouvelle demande de devis LL CARRELAGE", ""];
foreach ($fields as $label=>$value) { $lines[] = strtoupper($label) . " : " . $value; }
$payload = json_encode(['from'=>'Devis LL Carrelage <devis@llcarrelage.fr>','to'=>['llcarrelage@outlook.fr'],'subject'=>'Nouvelle demande de devis - LL CARRELAGE','text'=>implode("\n", $lines),'reply_to'=>($fields['email'] !== '' ? $fields['email'] : 'devis@llcarrelage.fr')], JSON_UNESCAPED_UNICODE);
$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$payload,CURLOPT_HTTPHEADER=>['Authorization: Bearer '.$key,'Content-Type: application/json'],CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>12]);
$response = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
if ($response === false || $status < 200 || $status >= 300) {
  flock($rateHandle, LOCK_UN);
  fclose($rateHandle);
  formError(502, 'Nous n’avons pas pu confirmer l’envoi. Merci de réessayer ou de nous appeler.');
}
$history[] = ['time' => $now, 'hash' => $requestHash];
rewind($rateHandle);
ftruncate($rateHandle, 0);
fwrite($rateHandle, json_encode($history));
fflush($rateHandle);
flock($rateHandle, LOCK_UN);
fclose($rateHandle);
header('Location: /merci-devis/', true, 303);
exit;
