<?php
function geminiKey(): string {
    $key = getenv('GEMINI_API_KEY');
    if ($key) return trim($key);
    $dir = getenv('PORTFOLIO_DATA_DIR') ?: dirname(__DIR__, 3).'/abdulla-private';
    $file = realpath($dir.'/gemini.key');
    $web = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: __DIR__;
    if (!$file || !is_readable($file) || str_starts_with(strtolower($file), strtolower($web.DIRECTORY_SEPARATOR))) return '';
    return trim((string)@file_get_contents($file));
}

function geminiTurn(string $role, string $text): array {
    return ['role'=>$role, 'parts'=>[['text'=>$text]]];
}

function geminiReply(string $key, string $model, array $history, string $facts): array {
    $url = 'https://generativelanguage.googleapis.com/v1beta/models/'.rawurlencode($model).':generateContent';
    $prompt = "You are Abdulla’s AI, a general-purpose assistant powered by Google Gemini. Answer questions on any subject in the user's language. Use plain text with readable paragraphs and lists. Be concise unless asked for detail. Be honest about uncertainty and do not claim to have browsed the web or contacted someone. When asked about Abdulla S, a document controller, use only the following public portfolio facts. Never invent employment, qualifications, clients, prices or contact information. Workflows are illustrative.\n".$facts;
    $req = curl_init($url);
    curl_setopt_array($req, [
        CURLOPT_RETURNTRANSFER=>true, CURLOPT_CONNECTTIMEOUT=>5, CURLOPT_TIMEOUT=>28,
        CURLOPT_HTTPHEADER=>['Content-Type: application/json','x-goog-api-key: '.$key],
        CURLOPT_POSTFIELDS=>json_encode([
            'systemInstruction'=>['parts'=>[['text'=>$prompt]]],
            'contents'=>$history, 'generationConfig'=>['maxOutputTokens'=>4096]
        ], JSON_INVALID_UTF8_SUBSTITUTE)
    ]);
    $data = json_decode((string)curl_exec($req), true);
    $status = curl_getinfo($req, CURLINFO_HTTP_CODE);
    $parts = [];
    foreach ($data['candidates'][0]['content']['parts'] ?? [] as $part) {
        if (empty($part['thought']) && isset($part['text'])) $parts[] = $part['text'];
    }
    $text = trim(implode('', $parts));
    if ($status !== 200 || $text === '') {
        error_log('Gemini chat unavailable. HTTP '.$status.' cURL '.curl_errno($req));
        return ['', $status];
    }
    return [$text, $status];
}
