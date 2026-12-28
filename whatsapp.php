<?php
function whatsappReady(): bool {
    return function_exists('curl_init') && getenv('WHATSAPP_ACCESS_TOKEN')
        && preg_match('/^[0-9]+$/D', (string)getenv('WHATSAPP_PHONE_NUMBER_ID'))
        && getenv('WHATSAPP_TEMPLATE_NAME');
}

function whatsappPayload(string $to, string $reference, array $fields): array {
    $values = [$reference, $fields['name'], $fields['email'], $fields['scope'], $fields['phone'], $fields['project']];
    $params = array_map(static fn($value) => [
        'type'=>'text', 'text'=>preg_replace('/\s+/u',' ',trim($value))
    ], $values);
    return [
        'messaging_product'=>'whatsapp', 'to'=>$to, 'type'=>'template',
        'template'=>[
            'name'=>getenv('WHATSAPP_TEMPLATE_NAME'),
            'language'=>['code'=>getenv('WHATSAPP_TEMPLATE_LANGUAGE') ?: 'en_US'],
            'components'=>[['type'=>'body','parameters'=>$params]]
        ]
    ];
}

function notifyWhatsapp(string $to, string $reference, array $fields): bool {
    $sender = getenv('WHATSAPP_PHONE_NUMBER_ID');
    $ch = curl_init("https://graph.facebook.com/v25.0/$sender/messages");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER=>true, CURLOPT_CONNECTTIMEOUT=>3, CURLOPT_TIMEOUT=>8,
        CURLOPT_HTTPHEADER=>['Content-Type: application/json','Authorization: Bearer '.getenv('WHATSAPP_ACCESS_TOKEN')],
        CURLOPT_POSTFIELDS=>json_encode(whatsappPayload($to,$reference,$fields), JSON_THROW_ON_ERROR)
    ]);
    $result = json_decode((string)curl_exec($ch),true);
    if (empty($result['messages'][0]['id'])) {
        error_log(sprintf('WhatsApp request %s failed (HTTP %d, API %d, transport %d)',
            $reference, curl_getinfo($ch,CURLINFO_HTTP_CODE), $result['error']['code']??0, curl_errno($ch)));
        return false;
    }
    return true;
}
