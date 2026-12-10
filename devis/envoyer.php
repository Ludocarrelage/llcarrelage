<?php
declare(strict_types=1);
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('Méthode non autorisée'); }
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $origin !== 'https://llcarrelage.fr') { http_response_code(403); exit('Origine non autorisée'); }
if (!empty($_POST['website'])) { http_response_code(400); exit('Demande invalide'); }
$fields = [];
foreach (['service','nature','ville','surface','projet','nom','email','telephone'] as $key) {
  $value = $_POST[$key] ?? '';
  if (!is_string($value)) { http_response_code(400); exit('Données invalides'); }
  $fields[$key] = trim($value);
}
foreach (['service','nature','ville','projet','nom','email','telephone'] as $key) {
  if ($fields[$key] === '') { http_response_code(400); exit('Champs obligatoires manquants'); }
}
if (($_POST['consentement'] ?? '') !== 'oui' || !filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) { http_response_code(400); exit('Coordonnées invalides'); }
if (!in_array($fields['service'], ['Carrelage / Faïence','Salle de bain / Douche italienne','Peinture / Enduits','Placo / Isolation','Autres travaux'], true) || !in_array($fields['nature'], ['Rénovation','Neuf'], true)) { http_response_code(400); exit('Choix invalide'); }
foreach (['ville'=>100,'projet'=>3000,'nom'=>120,'email'=>200,'telephone'=>30] as $key=>$max) {
  if (strlen($fields[$key]) > $max * 4) { http_response_code(400); exit('Champ trop long'); }
}
if ($fields['surface'] !== '' && (!is_numeric($fields['surface']) || (float)$fields['surface'] < 0 || (float)$fields['surface'] > 100000)) { http_response_code(400); exit('Surface invalide'); }
// Configuration privée placée au même niveau que public_html (jamais dans GitHub).
$configFile = dirname(__DIR__, 2) . '/private_config/resend.php';
$key = getenv('RESEND_API_KEY');
if (!$key && is_file($configFile) && is_readable($configFile)) {
  $config = require $configFile;
  if (is_array($config) && isset($config['api_key']) && is_string($config['api_key'])) {
    $key = $config['api_key'];
  }
}
if (!$key) { http_response_code(503); exit('Service temporairement indisponible'); }
$lines = ["Nouvelle demande de devis LL CARRELAGE", ""];
foreach ($fields as $label=>$value) { $lines[] = strtoupper($label) . " : " . $value; }
$payload = json_encode(['from'=>'Devis LL Carrelage <devis@llcarrelage.fr>','to'=>['llcarrelage@outlook.fr'],'subject'=>'Nouvelle demande de devis - LL CARRELAGE','text'=>implode("\n", $lines),'reply_to'=>$fields['email']], JSON_UNESCAPED_UNICODE);
$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$payload,CURLOPT_HTTPHEADER=>['Authorization: Bearer '.$key,'Content-Type: application/json'],CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>12]);
$response = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
if ($response === false || $status < 200 || $status >= 300) { http_response_code(502); exit('Envoi indisponible. Merci de réessayer ultérieurement.'); }
header('Location: /merci-devis/', true, 303);
exit;
